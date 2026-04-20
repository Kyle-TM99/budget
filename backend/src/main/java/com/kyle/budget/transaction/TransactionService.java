package com.kyle.budget.transaction;

import com.kyle.budget.common.exception.BusinessException;
import com.kyle.budget.transaction.dto.TransactionDtos.Request;
import com.kyle.budget.transaction.dto.TransactionDtos.Response;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository transactionRepository;

    @Transactional(readOnly = true)
    public List<Response> search(Long userId, LocalDate from, LocalDate to,
                                 TransactionType type, Long categoryId) {
        return transactionRepository.search(userId, from, to, type, categoryId).stream()
                .map(Response::from)
                .toList();
    }

    @Transactional
    public Response create(Long userId, Request req) {
        Transaction t = Transaction.builder()
                .userId(userId)
                .accountId(req.accountId())
                .categoryId(req.categoryId())
                .type(req.type())
                .amount(req.amount())
                .occurredOn(req.occurredOn())
                .memo(req.memo())
                .build();
        return Response.from(transactionRepository.save(t));
    }

    @Transactional
    public Response update(Long userId, Long id, Request req) {
        Transaction t = transactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> BusinessException.notFound("Transaction"));
        t.update(req.accountId(), req.categoryId(), req.type(),
                req.amount(), req.occurredOn(), req.memo());
        return Response.from(t);
    }

    @Transactional
    public void delete(Long userId, Long id) {
        Transaction t = transactionRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> BusinessException.notFound("Transaction"));
        transactionRepository.delete(t);
    }

    /**
     * 부채 상환에서 자동으로 생성되는 거래 (출금 계좌에서 빠져나가는 EXPENSE/REPAYMENT 흐름)
     */
    @Transactional
    public Transaction createForRepayment(Long userId, Long accountId, Long liabilityId,
                                          java.math.BigDecimal amount, java.time.LocalDate paidOn,
                                          String memo) {
        Transaction t = Transaction.builder()
                .userId(userId)
                .accountId(accountId)
                .liabilityId(liabilityId)
                .type(TransactionType.REPAYMENT)
                .amount(amount)
                .occurredOn(paidOn)
                .memo(memo)
                .build();
        return transactionRepository.save(t);
    }

    /**
     * 예적금 납입에서 자동으로 생성되는 거래
     */
    @Transactional
    public Transaction createForSavings(Long userId, Long accountId, Long savingsPlanId,
                                        java.math.BigDecimal amount, java.time.LocalDate paidOn,
                                        String memo) {
        Transaction t = Transaction.builder()
                .userId(userId)
                .accountId(accountId)
                .savingsPlanId(savingsPlanId)
                .type(TransactionType.SAVINGS)
                .amount(amount)
                .occurredOn(paidOn)
                .memo(memo)
                .build();
        return transactionRepository.save(t);
    }

    @Transactional
    public void deleteById(Long userId, Long id) {
        transactionRepository.findByIdAndUserId(id, userId).ifPresent(transactionRepository::delete);
    }
}
