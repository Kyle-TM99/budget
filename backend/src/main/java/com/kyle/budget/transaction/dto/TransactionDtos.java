package com.kyle.budget.transaction.dto;

import com.kyle.budget.transaction.Transaction;
import com.kyle.budget.transaction.TransactionType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public class TransactionDtos {

    public record Request(
            @NotNull Long accountId,
            Long categoryId,
            @NotNull TransactionType type,
            @NotNull @Positive BigDecimal amount,
            @NotNull LocalDate occurredOn,
            @Size(max = 255) String memo
    ) {}

    public record Response(
            Long id,
            Long accountId,
            Long categoryId,
            Long liabilityId,
            Long savingsPlanId,
            TransactionType type,
            BigDecimal amount,
            LocalDate occurredOn,
            String memo
    ) {
        public static Response from(Transaction t) {
            return new Response(t.getId(), t.getAccountId(), t.getCategoryId(),
                    t.getLiabilityId(), t.getSavingsPlanId(),
                    t.getType(), t.getAmount(), t.getOccurredOn(), t.getMemo());
        }
    }
}
