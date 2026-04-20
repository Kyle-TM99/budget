package com.kyle.budget.account.dto;

import com.kyle.budget.account.Account;
import com.kyle.budget.account.AccountType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public class AccountDtos {

    public record Request(
            @NotBlank @Size(max = 50) String name,
            @NotNull AccountType type,
            BigDecimal initialBalance
    ) {}

    public record Response(Long id, String name, AccountType type, BigDecimal initialBalance) {
        public static Response from(Account a) {
            return new Response(a.getId(), a.getName(), a.getType(), a.getInitialBalance());
        }
    }
}
