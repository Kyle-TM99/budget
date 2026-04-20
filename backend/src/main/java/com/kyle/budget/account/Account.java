package com.kyle.budget.account;

import com.kyle.budget.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Getter
@Table(name = "accounts", indexes = @Index(name = "idx_account_user", columnList = "user_id"))
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Account extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false, length = 50)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AccountType type;

    @Column(name = "initial_balance", nullable = false, precision = 19, scale = 2)
    private BigDecimal initialBalance;

    @Builder
    private Account(Long userId, String name, AccountType type, BigDecimal initialBalance) {
        this.userId = userId;
        this.name = name;
        this.type = type;
        this.initialBalance = initialBalance == null ? BigDecimal.ZERO : initialBalance;
    }

    public void update(String name, AccountType type, BigDecimal initialBalance) {
        this.name = name;
        this.type = type;
        this.initialBalance = initialBalance == null ? BigDecimal.ZERO : initialBalance;
    }
}
