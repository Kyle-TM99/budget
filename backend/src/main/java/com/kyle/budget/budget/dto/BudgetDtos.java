package com.kyle.budget.budget.dto;

import com.kyle.budget.budget.Budget;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

public class BudgetDtos {

    public record Request(
            @NotNull Long categoryId,
            @NotNull @Min(2000) @Max(2999) Integer year,
            @NotNull @Min(1) @Max(12) Integer month,
            @NotNull @PositiveOrZero BigDecimal amount
    ) {}

    public record Response(Long id, Long categoryId, int year, int month, BigDecimal amount) {
        public static Response from(Budget b) {
            return new Response(b.getId(), b.getCategoryId(), b.getYear(), b.getMonth(), b.getAmount());
        }
    }
}
