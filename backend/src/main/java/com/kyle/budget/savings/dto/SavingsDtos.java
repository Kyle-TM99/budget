package com.kyle.budget.savings.dto;

import com.kyle.budget.savings.*;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class SavingsDtos {

    public record Request(
            @NotBlank @Size(max = 60) String name,
            @NotNull SavingsType type,
            @NotNull @PositiveOrZero BigDecimal principalAmount,
            @NotNull @PositiveOrZero BigDecimal monthlyContribution,
            @NotNull @PositiveOrZero @DecimalMax("100.000") BigDecimal interestRate,
            @NotNull InterestType interestType,
            @NotNull TaxType taxType,
            @NotNull LocalDate startedOn,
            @NotNull LocalDate maturityDate,
            @Min(1) @Max(31) Integer depositDay,
            Long linkedAccountId,
            @Size(max = 255) String memo
    ) {}

    public record Summary(
            Long id,
            String name,
            SavingsType type,
            BigDecimal principalAmount,
            BigDecimal monthlyContribution,
            BigDecimal interestRate,
            InterestType interestType,
            TaxType taxType,
            LocalDate startedOn,
            LocalDate maturityDate,
            Integer depositDay,
            Long linkedAccountId,
            String memo,
            boolean closed,
            BigDecimal accumulated,         // 누적 납입(예금: principal, 적금: principal + sum(contribution))
            BigDecimal targetContribution,  // 만기까지 총 납입 예정
            BigDecimal expectedInterest,
            BigDecimal expectedTax,
            BigDecimal expectedPayout,
            Double progressPercent,         // accumulated / targetContribution * 100
            Integer dDayToMaturity
    ) {}

    public record ContributionRequest(
            @NotNull LocalDate paidOn,
            @NotNull @Positive BigDecimal amount,
            Long accountId,
            @Size(max = 255) String memo
    ) {}

    public record ContributionResponse(
            Long id,
            Long savingsPlanId,
            LocalDate paidOn,
            BigDecimal amount,
            Long transactionId,
            String memo
    ) {}

    public record Detail(Summary summary, List<ContributionResponse> contributions) {}
}
