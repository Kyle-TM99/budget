package com.kyle.budget.liability.dto;

import com.kyle.budget.liability.Liability;
import com.kyle.budget.liability.LiabilityType;
import com.kyle.budget.liability.RepaymentMethod;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class LiabilityDtos {

    public record Request(
            @NotBlank @Size(max = 60) String name,
            @NotNull LiabilityType type,
            @NotNull @PositiveOrZero BigDecimal principalAmount,
            @NotNull @PositiveOrZero @DecimalMax("100.000") BigDecimal interestRate,
            @NotNull RepaymentMethod repaymentMethod,
            @NotNull LocalDate startedOn,
            LocalDate maturityDate,
            @Min(1) @Max(31) Integer paymentDay,
            Long linkedAccountId,
            @Size(max = 255) String memo
    ) {}

    public record Summary(
            Long id,
            String name,
            LiabilityType type,
            BigDecimal principalAmount,
            BigDecimal interestRate,
            RepaymentMethod repaymentMethod,
            LocalDate startedOn,
            LocalDate maturityDate,
            Integer paymentDay,
            Long linkedAccountId,
            String memo,
            boolean closed,
            BigDecimal paidPrincipal,
            BigDecimal paidInterest,
            BigDecimal currentBalance,
            Double progressPercent,
            LocalDate nextDueDate,
            BigDecimal nextDueAmount,
            Integer dDayToNextDue
    ) {
        public static Summary of(Liability l, BigDecimal paidPrincipal, BigDecimal paidInterest,
                                 LocalDate nextDueDate, BigDecimal nextDueAmount,
                                 Integer dDayToNextDue) {
            BigDecimal balance = l.getPrincipalAmount().subtract(paidPrincipal);
            if (balance.signum() < 0) balance = BigDecimal.ZERO;
            double progress = l.getPrincipalAmount().signum() == 0 ? 0d
                    : paidPrincipal.doubleValue() / l.getPrincipalAmount().doubleValue() * 100d;
            return new Summary(
                    l.getId(), l.getName(), l.getType(), l.getPrincipalAmount(),
                    l.getInterestRate(), l.getRepaymentMethod(), l.getStartedOn(),
                    l.getMaturityDate(), l.getPaymentDay(), l.getLinkedAccountId(),
                    l.getMemo(), l.isClosed(),
                    paidPrincipal, paidInterest, balance,
                    Math.round(progress * 10) / 10.0,
                    nextDueDate, nextDueAmount, dDayToNextDue);
        }
    }

    public record ScheduleRow(
            int seq,
            LocalDate dueDate,
            BigDecimal principal,
            BigDecimal interest,
            BigDecimal total,
            BigDecimal balance
    ) {}

    public record Detail(Summary summary, List<ScheduleRow> schedule, List<RepaymentResponse> repayments) {}

    public record RepaymentRequest(
            @NotNull LocalDate paidOn,
            @NotNull @PositiveOrZero BigDecimal principalAmount,
            @NotNull @PositiveOrZero BigDecimal interestAmount,
            Long accountId,            // 출금 계좌 (지정 시 자동 거래 생성)
            @Size(max = 255) String memo
    ) {}

    public record RepaymentResponse(
            Long id,
            Long liabilityId,
            LocalDate paidOn,
            BigDecimal principalAmount,
            BigDecimal interestAmount,
            BigDecimal totalAmount,
            Long transactionId,
            String memo
    ) {}
}
