package com.kyle.budget.savings;

import com.kyle.budget.common.exception.BusinessException;
import com.kyle.budget.savings.dto.SavingsDtos.*;
import com.kyle.budget.transaction.Transaction;
import com.kyle.budget.transaction.TransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SavingsService {

    private final SavingsPlanRepository planRepository;
    private final SavingsContributionRepository contributionRepository;
    private final TransactionService transactionService;

    @Transactional(readOnly = true)
    public List<Summary> list(Long userId) {
        return planRepository.findAllByUserIdOrderByClosedAscIdAsc(userId).stream()
                .map(p -> toSummary(userId, p))
                .toList();
    }

    @Transactional(readOnly = true)
    public Detail detail(Long userId, Long id) {
        SavingsPlan p = planRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> BusinessException.notFound("SavingsPlan"));
        Summary summary = toSummary(userId, p);
        List<ContributionResponse> contributions = contributionRepository
                .findAllBySavingsPlanIdAndUserIdOrderByPaidOnDescIdDesc(id, userId)
                .stream().map(this::toContributionResponse).toList();
        return new Detail(summary, contributions);
    }

    @Transactional
    public Summary create(Long userId, Request req) {
        SavingsPlan p = SavingsPlan.builder()
                .userId(userId)
                .name(req.name())
                .type(req.type())
                .principalAmount(req.principalAmount())
                .monthlyContribution(req.monthlyContribution())
                .interestRate(req.interestRate())
                .interestType(req.interestType())
                .taxType(req.taxType())
                .startedOn(req.startedOn())
                .maturityDate(req.maturityDate())
                .depositDay(req.depositDay())
                .linkedAccountId(req.linkedAccountId())
                .memo(req.memo())
                .build();
        return toSummary(userId, planRepository.save(p));
    }

    @Transactional
    public Summary update(Long userId, Long id, Request req) {
        SavingsPlan p = planRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> BusinessException.notFound("SavingsPlan"));
        p.update(req.name(), req.type(), req.principalAmount(), req.monthlyContribution(),
                req.interestRate(), req.interestType(), req.taxType(),
                req.startedOn(), req.maturityDate(), req.depositDay(),
                req.linkedAccountId(), req.memo());
        return toSummary(userId, p);
    }

    @Transactional
    public void delete(Long userId, Long id) {
        SavingsPlan p = planRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> BusinessException.notFound("SavingsPlan"));
        contributionRepository.findAllBySavingsPlanIdAndUserIdOrderByPaidOnDescIdDesc(id, userId)
                .forEach(c -> {
                    if (c.getTransactionId() != null) {
                        transactionService.deleteById(userId, c.getTransactionId());
                    }
                    contributionRepository.delete(c);
                });
        planRepository.delete(p);
    }

    @Transactional
    public Summary close(Long userId, Long id) {
        SavingsPlan p = planRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> BusinessException.notFound("SavingsPlan"));
        p.close();
        return toSummary(userId, p);
    }

    @Transactional
    public ContributionResponse addContribution(Long userId, Long planId, ContributionRequest req) {
        SavingsPlan p = planRepository.findByIdAndUserId(planId, userId)
                .orElseThrow(() -> BusinessException.notFound("SavingsPlan"));

        Long accountId = req.accountId() != null ? req.accountId() : p.getLinkedAccountId();
        Long txId = null;
        if (accountId != null && req.amount().signum() > 0) {
            Transaction t = transactionService.createForSavings(
                    userId, accountId, p.getId(), req.amount(), req.paidOn(),
                    "[" + p.getName() + "] 납입" + (req.memo() == null ? "" : " · " + req.memo()));
            txId = t.getId();
        }

        SavingsContribution c = SavingsContribution.builder()
                .userId(userId)
                .savingsPlanId(p.getId())
                .paidOn(req.paidOn())
                .amount(req.amount())
                .transactionId(txId)
                .memo(req.memo())
                .build();
        contributionRepository.save(c);
        return toContributionResponse(c);
    }

    @Transactional
    public void deleteContribution(Long userId, Long planId, Long contributionId) {
        SavingsContribution c = contributionRepository.findByIdAndUserId(contributionId, userId)
                .filter(x -> x.getSavingsPlanId().equals(planId))
                .orElseThrow(() -> BusinessException.notFound("SavingsContribution"));
        if (c.getTransactionId() != null) {
            transactionService.deleteById(userId, c.getTransactionId());
        }
        contributionRepository.delete(c);
    }

    private Summary toSummary(Long userId, SavingsPlan p) {
        BigDecimal contribSum = contributionRepository.sumByPlan(userId, p.getId());
        BigDecimal accumulated = p.getPrincipalAmount().add(contribSum);

        long monthsTotal = ChronoUnit.MONTHS.between(
                p.getStartedOn().withDayOfMonth(1),
                p.getMaturityDate().withDayOfMonth(1));
        if (monthsTotal < 0) monthsTotal = 0;

        BigDecimal targetContribution = switch (p.getType()) {
            case TIME_DEPOSIT -> p.getPrincipalAmount();
            case INSTALLMENT_SAVINGS -> p.getMonthlyContribution()
                    .multiply(BigDecimal.valueOf(monthsTotal));
            case FREE_SAVINGS -> p.getMonthlyContribution()
                    .multiply(BigDecimal.valueOf(monthsTotal));
        };

        MaturityCalculator.Result m = MaturityCalculator.estimate(p);

        double progress = targetContribution.signum() == 0 ? 0d
                : Math.min(100d, accumulated.doubleValue() / targetContribution.doubleValue() * 100d);
        Integer dDay = (int) ChronoUnit.DAYS.between(LocalDate.now(), p.getMaturityDate());

        return new Summary(
                p.getId(), p.getName(), p.getType(), p.getPrincipalAmount(),
                p.getMonthlyContribution(), p.getInterestRate(), p.getInterestType(),
                p.getTaxType(), p.getStartedOn(), p.getMaturityDate(), p.getDepositDay(),
                p.getLinkedAccountId(), p.getMemo(), p.isClosed(),
                accumulated, targetContribution,
                m.interest(), m.tax(), m.payoutAmount(),
                Math.round(progress * 10) / 10.0,
                dDay);
    }

    private ContributionResponse toContributionResponse(SavingsContribution c) {
        return new ContributionResponse(c.getId(), c.getSavingsPlanId(), c.getPaidOn(),
                c.getAmount(), c.getTransactionId(), c.getMemo());
    }
}
