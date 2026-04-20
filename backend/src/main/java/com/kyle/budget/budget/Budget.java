package com.kyle.budget.budget;

import com.kyle.budget.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Getter
@Table(name = "budgets",
        uniqueConstraints = @UniqueConstraint(name = "uk_budget_user_cat_ym",
                columnNames = {"user_id", "category_id", "year", "month"}),
        indexes = @Index(name = "idx_budget_user_ym", columnList = "user_id, year, month"))
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Budget extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "category_id", nullable = false)
    private Long categoryId;

    @Column(nullable = false)
    private int year;

    @Column(nullable = false)
    private int month;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    @Builder
    private Budget(Long userId, Long categoryId, int year, int month, BigDecimal amount) {
        this.userId = userId;
        this.categoryId = categoryId;
        this.year = year;
        this.month = month;
        this.amount = amount;
    }

    public void changeAmount(BigDecimal amount) {
        this.amount = amount;
    }
}
