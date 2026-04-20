package com.kyle.budget.liability;

import com.kyle.budget.common.exception.BusinessException;
import com.kyle.budget.liability.dto.LiabilityDtos.*;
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
public class LiabilityService {

    private final LiabilityRepository liabilityRepository;
    private final LiabilityRepaymentRepository repaymentRepository;
    private final TransactionService transactionService;

    @Transactional(readOnly = true)
    public List<Summary> list(Long userId) {
        return liabilityRepository.findAllByUserIdOrderByClosedAscIdAsc(userId).stream()
                .map(l -> toSummary(userId, l))
                .toList();
    }

    @Transactional(readOnly = true)
    public Detail detail(Long userId, Long id) {
        Liability l = liabilityRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> BusinessException.notFound("Liability"));
        Summary summary = toSummary(userId, l);
        List<ScheduleRow> schedule = RepaymentScheduleCalculator.calculate(l).stream()
                .map(r -> new ScheduleRow(r.seq(), r.dueDate(), r.principal(), r.interest(),
                        r.total(), r.balance()))
                .toList();
        List<RepaymentResponse> repayments = repaymentRepository
                .findAllByLiabilityIdAndUserIdOrderByPaidOnDescIdDesc(id, userId)
                .stream().map(this::toRepaymentResponse).toList();
        return new Detail(summary, schedule, repayments);
    }

    @Transactional
    public Summary create(Long userId, Request req) {
        Liability l = Liability.builder()
                .userId(userId)
                .name(req.name())
                .type(req.type())
                .principalAmount(req.principalAmount())
                .interestRate(req.interestRate())
                .repaymentMethod(req.repaymentMethod())
                .startedOn(req.startedOn())
                .maturityDate(req.maturityDate())
                .paymentDay(req.paymentDay())
                .linkedAccountId(req.linkedAccountId())
                .memo(req.memo())
                .build();
        return toSummary(userId, liabilityRepository.save(l));
    }

    @Transactional
    public Summary update(Long userId, Long id, Request req) {
        Liability l = liabilityRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> BusinessException.notFound("Liability"));
        l.update(req.name(), req.type(), req.principalAmount(), req.interestRate(),
                req.repaymentMethod(), req.startedOn(), req.maturityDate(),
                req.paymentDay(), req.linkedAccountId(), req.memo());
        return toSummary(userId, l);
    }

    @Transactional
    public void delete(Long userId, Long id) {
        Liability l = liabilityRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> BusinessException.notFound("Liability"));
        repaymentRepository.findAllByLiabilityIdAndUserIdOrderByPaidOnDescIdDesc(id, userId)
                .forEach(r -> {
                    if (r.getTransactionId() != null) {
                        transactionService.deleteById(userId, r.getTransactionId());
                    }
                    repaymentRepository.delete(r);
                });
        liabilityRepository.delete(l);
    }

    @Transactional
    public Summary close(Long userId, Long id) {
        Liability l = liabilityRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> BusinessException.notFound("Liability"));
        l.close();
        return toSummary(userId, l);
    }

    @Transactional
    public RepaymentResponse addRepayment(Long userId, Long liabilityId, RepaymentRequest req) {
        Liability l = liabilityRepository.findByIdAndUserId(liabilityId, userId)
                .orElseThrow(() -> BusinessException.notFound("Liability"));

        BigDecimal total = req.principalAmount().add(req.interestAmount());
        Long txId = null;
        Long accountId = req.accountId() != null ? req.accountId() : l.getLinkedAccountId();
        if (accountId != null && total.signum() > 0) {
            Transaction t = transactionService.createForRepayment(
                    userId, accountId, l.getId(), total, req.paidOn(),
                    "[" + l.getName() + "] 상환" + (req.memo() == null ? "" : " · " + req.memo()));
            txId = t.getId();
        }

        LiabilityRepayment r = LiabilityRepayment.builder()
                .userId(userId)
                .liabilityId(l.getId())
                .paidOn(req.paidOn())
                .principalAmount(req.principalAmount())
                .interestAmount(req.interestAmount())
                .transactionId(txId)
                .memo(req.memo())
                .build();
        repaymentRepository.save(r);

        // 잔액이 0 이하이면 자동 상환완료 처리
        BigDecimal paidPrincipal = repaymentRepository.sumPaidPrincipal(userId, l.getId());
        if (paidPrincipal.compareTo(l.getPrincipalAmount()) >= 0) {
            l.close();
        }
        return toRepaymentResponse(r);
    }

    @Transactional
    public void deleteRepayment(Long userId, Long liabilityId, Long repaymentId) {
        LiabilityRepayment r = repaymentRepository.findByIdAndUserId(repaymentId, userId)
                .filter(x -> x.getLiabilityId().equals(liabilityId))
                .orElseThrow(() -> BusinessException.notFound("LiabilityRepayment"));
        if (r.getTransactionId() != null) {
            transactionService.deleteById(userId, r.getTransactionId());
        }
        repaymentRepository.delete(r);
    }

    private Summary toSummary(Long userId, Liability l) {
        BigDecimal paidPrincipal = repaymentRepository.sumPaidPrincipal(userId, l.getId());
        BigDecimal paidInterest = repaymentRepository.sumPaidInterest(userId, l.getId());
        LocalDate today = LocalDate.now();

        List<RepaymentScheduleCalculator.Row> schedule = RepaymentScheduleCalculator.calculate(l);
        LocalDate nextDue = null;
        BigDecimal nextDueAmount = null;
        Integer dDay = null;
        for (var row : schedule) {
            if (!row.dueDate().isBefore(today)) {
                nextDue = row.dueDate();
                nextDueAmount = row.total();
                dDay = (int) ChronoUnit.DAYS.between(today, nextDue);
                break;
            }
        }
        return Summary.of(l, paidPrincipal, paidInterest, nextDue, nextDueAmount, dDay);
    }

    private RepaymentResponse toRepaymentResponse(LiabilityRepayment r) {
        return new RepaymentResponse(r.getId(), r.getLiabilityId(), r.getPaidOn(),
                r.getPrincipalAmount(), r.getInterestAmount(), r.totalAmount(),
                r.getTransactionId(), r.getMemo());
    }
}
