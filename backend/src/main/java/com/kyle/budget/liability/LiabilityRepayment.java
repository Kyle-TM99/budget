package com.kyle.budget.liability;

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
@Table(name = "liability_repayments", indexes = {
        @Index(name = "idx_lrep_liability", columnList = "liability_id, paid_on"),
        @Index(name = "idx_lrep_user", columnList = "user_id, paid_on")
})
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class LiabilityRepayment extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "liability_id", nullable = false)
    private Long liabilityId;

    @Column(name = "paid_on", nullable = false)
    private LocalDate paidOn;

    @Column(name = "principal_amount", nullable = false, precision = 19, scale = 2)
    private BigDecimal principalAmount;

    @Column(name = "interest_amount", nullable = false, precision = 19, scale = 2)
    private BigDecimal interestAmount;

    @Column(name = "transaction_id")
    private Long transactionId;

    @Column(length = 255)
    private String memo;

    @Builder
    private LiabilityRepayment(Long userId, Long liabilityId, LocalDate paidOn,
                               BigDecimal principalAmount, BigDecimal interestAmount,
                               Long transactionId, String memo) {
        this.userId = userId;
        this.liabilityId = liabilityId;
        this.paidOn = paidOn;
        this.principalAmount = principalAmount == null ? BigDecimal.ZERO : principalAmount;
        this.interestAmount = interestAmount == null ? BigDecimal.ZERO : interestAmount;
        this.transactionId = transactionId;
        this.memo = memo;
    }

    public BigDecimal totalAmount() {
        return principalAmount.add(interestAmount);
    }

    public void linkTransaction(Long transactionId) {
        this.transactionId = transactionId;
    }
}
