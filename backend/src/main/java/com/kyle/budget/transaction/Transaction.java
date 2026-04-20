package com.kyle.budget.transaction;

import com.kyle.budget.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Getter
@Table(name = "transactions", indexes = {
        @Index(name = "idx_tx_user_date", columnList = "user_id, occurred_on"),
        @Index(name = "idx_tx_account", columnList = "account_id"),
        @Index(name = "idx_tx_category", columnList = "category_id"),
        @Index(name = "idx_tx_liability", columnList = "liability_id"),
        @Index(name = "idx_tx_savings", columnList = "savings_plan_id")
})
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Transaction extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "account_id", nullable = false)
    private Long accountId;

    @Column(name = "category_id")
    private Long categoryId;

    @Column(name = "liability_id")
    private Long liabilityId;

    @Column(name = "savings_plan_id")
    private Long savingsPlanId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TransactionType type;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    @Column(name = "occurred_on", nullable = false)
    private LocalDate occurredOn;

    @Column(length = 255)
    private String memo;

    @Builder
    private Transaction(Long userId, Long accountId, Long categoryId, Long liabilityId, Long savingsPlanId,
                        TransactionType type, BigDecimal amount, LocalDate occurredOn, String memo) {
        this.userId = userId;
        this.accountId = accountId;
        this.categoryId = categoryId;
        this.liabilityId = liabilityId;
        this.savingsPlanId = savingsPlanId;
        this.type = type;
        this.amount = amount;
        this.occurredOn = occurredOn;
        this.memo = memo;
    }

    public void update(Long accountId, Long categoryId, TransactionType type,
                       BigDecimal amount, LocalDate occurredOn, String memo) {
        this.accountId = accountId;
        this.categoryId = categoryId;
        this.type = type;
        this.amount = amount;
        this.occurredOn = occurredOn;
        this.memo = memo;
    }
}
