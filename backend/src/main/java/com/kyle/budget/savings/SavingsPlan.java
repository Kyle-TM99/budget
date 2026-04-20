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
@Table(name = "savings_plans", indexes = @Index(name = "idx_savings_user", columnList = "user_id"))
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class SavingsPlan extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false, length = 60)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private SavingsType type;

    /** 정기예금: 가입원금 / 적금: 0 (납입으로 누적) */
    @Column(name = "principal_amount", nullable = false, precision = 19, scale = 2)
    private BigDecimal principalAmount;

    /** 정기적금: 월 납입액 / 자유·예금: 0 또는 권장액 */
    @Column(name = "monthly_contribution", nullable = false, precision = 19, scale = 2)
    private BigDecimal monthlyContribution;

    /** 연 이자율 (%) */
    @Column(name = "interest_rate", nullable = false, precision = 6, scale = 3)
    private BigDecimal interestRate;

    @Enumerated(EnumType.STRING)
    @Column(name = "interest_type", nullable = false, length = 20)
    private InterestType interestType;

    @Enumerated(EnumType.STRING)
    @Column(name = "tax_type", nullable = false, length = 20)
    private TaxType taxType;

    @Column(name = "started_on", nullable = false)
    private LocalDate startedOn;

    @Column(name = "maturity_date", nullable = false)
    private LocalDate maturityDate;

    /** 적금 납입일 (1~31) */
    @Column(name = "deposit_day")
    private Integer depositDay;

    @Column(name = "linked_account_id")
    private Long linkedAccountId;

    @Column(length = 255)
    private String memo;

    @Column(nullable = false)
    private boolean closed;

    @Builder
    private SavingsPlan(Long userId, String name, SavingsType type, BigDecimal principalAmount,
                        BigDecimal monthlyContribution, BigDecimal interestRate, InterestType interestType,
                        TaxType taxType, LocalDate startedOn, LocalDate maturityDate, Integer depositDay,
                        Long linkedAccountId, String memo) {
        this.userId = userId;
        this.name = name;
        this.type = type;
        this.principalAmount = principalAmount == null ? BigDecimal.ZERO : principalAmount;
        this.monthlyContribution = monthlyContribution == null ? BigDecimal.ZERO : monthlyContribution;
        this.interestRate = interestRate;
        this.interestType = interestType;
        this.taxType = taxType;
        this.startedOn = startedOn;
        this.maturityDate = maturityDate;
        this.depositDay = depositDay;
        this.linkedAccountId = linkedAccountId;
        this.memo = memo;
        this.closed = false;
    }

    public void update(String name, SavingsType type, BigDecimal principalAmount,
                       BigDecimal monthlyContribution, BigDecimal interestRate, InterestType interestType,
                       TaxType taxType, LocalDate startedOn, LocalDate maturityDate, Integer depositDay,
                       Long linkedAccountId, String memo) {
        this.name = name;
        this.type = type;
        this.principalAmount = principalAmount == null ? BigDecimal.ZERO : principalAmount;
        this.monthlyContribution = monthlyContribution == null ? BigDecimal.ZERO : monthlyContribution;
        this.interestRate = interestRate;
        this.interestType = interestType;
        this.taxType = taxType;
        this.startedOn = startedOn;
        this.maturityDate = maturityDate;
        this.depositDay = depositDay;
        this.linkedAccountId = linkedAccountId;
        this.memo = memo;
    }

    public void close() {
        this.closed = true;
    }
}
