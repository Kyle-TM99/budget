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
@Table(name = "liabilities", indexes = @Index(name = "idx_liability_user", columnList = "user_id"))
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Liability extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false, length = 60)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private LiabilityType type;

    @Column(name = "principal_amount", nullable = false, precision = 19, scale = 2)
    private BigDecimal principalAmount;

    @Column(name = "interest_rate", nullable = false, precision = 6, scale = 3)
    private BigDecimal interestRate;

    @Enumerated(EnumType.STRING)
    @Column(name = "repayment_method", nullable = false, length = 30)
    private RepaymentMethod repaymentMethod;

    @Column(name = "started_on", nullable = false)
    private LocalDate startedOn;

    @Column(name = "maturity_date")
    private LocalDate maturityDate;

    @Column(name = "payment_day")
    private Integer paymentDay;

    @Column(name = "linked_account_id")
    private Long linkedAccountId;

    @Column(length = 255)
    private String memo;

    @Column(nullable = false)
    private boolean closed;

    @Builder
    private Liability(Long userId, String name, LiabilityType type, BigDecimal principalAmount,
                      BigDecimal interestRate, RepaymentMethod repaymentMethod, LocalDate startedOn,
                      LocalDate maturityDate, Integer paymentDay, Long linkedAccountId, String memo) {
        this.userId = userId;
        this.name = name;
        this.type = type;
        this.principalAmount = principalAmount;
        this.interestRate = interestRate;
        this.repaymentMethod = repaymentMethod;
        this.startedOn = startedOn;
        this.maturityDate = maturityDate;
        this.paymentDay = paymentDay;
        this.linkedAccountId = linkedAccountId;
        this.memo = memo;
        this.closed = false;
    }

    public void update(String name, LiabilityType type, BigDecimal principalAmount, BigDecimal interestRate,
                       RepaymentMethod repaymentMethod, LocalDate startedOn, LocalDate maturityDate,
                       Integer paymentDay, Long linkedAccountId, String memo) {
        this.name = name;
        this.type = type;
        this.principalAmount = principalAmount;
        this.interestRate = interestRate;
        this.repaymentMethod = repaymentMethod;
        this.startedOn = startedOn;
        this.maturityDate = maturityDate;
        this.paymentDay = paymentDay;
        this.linkedAccountId = linkedAccountId;
        this.memo = memo;
    }

    public void close() {
        this.closed = true;
    }
}
