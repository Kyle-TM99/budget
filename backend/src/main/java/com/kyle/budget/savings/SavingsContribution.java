package com.kyle.budget.savings;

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
@Table(name = "savings_contributions", indexes = {
        @Index(name = "idx_scon_plan", columnList = "savings_plan_id, paid_on"),
        @Index(name = "idx_scon_user", columnList = "user_id, paid_on")
})
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class SavingsContribution extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "savings_plan_id", nullable = false)
    private Long savingsPlanId;

    @Column(name = "paid_on", nullable = false)
    private LocalDate paidOn;

    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    @Column(name = "transaction_id")
    private Long transactionId;

    @Column(length = 255)
    private String memo;

    @Builder
    private SavingsContribution(Long userId, Long savingsPlanId, LocalDate paidOn, BigDecimal amount,
                                Long transactionId, String memo) {
        this.userId = userId;
        this.savingsPlanId = savingsPlanId;
        this.paidOn = paidOn;
        this.amount = amount;
        this.transactionId = transactionId;
        this.memo = memo;
    }
}
