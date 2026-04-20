package com.kyle.budget.savings;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.temporal.ChronoUnit;

/**
 * 예적금 만기 예상액 계산.
 *
 * - 정기예금: 원금 P를 N개월 예치 → 단리/월복리 이자 계산
 * - 정기적금: 매월 1회 균등 납입 → 회차별 잔여 개월에 대한 이자
 * - 자유적금: 실제 누적 납입액과 평균 거치기간을 가정하여 약식 추정
 *
 * 모든 금액은 원 단위(소수점 0자리)로 반올림.
 */
public final class MaturityCalculator {

    public record Result(
            BigDecimal totalContribution,   // 총 납입(예금은 원금)
            BigDecimal interest,            // 세전 이자
            BigDecimal tax,                 // 이자 과세액
            BigDecimal payoutAmount         // 만기 수령액 = 원금/납입 + 이자 - 세금
    ) {}

    private MaturityCalculator() {}

    public static Result estimate(SavingsPlan plan) {
        long months = ChronoUnit.MONTHS.between(
                plan.getStartedOn().withDayOfMonth(1),
                plan.getMaturityDate().withDayOfMonth(1));
        if (months <= 0) {
            return new Result(plan.getPrincipalAmount(), BigDecimal.ZERO, BigDecimal.ZERO,
                    plan.getPrincipalAmount());
        }
        int n = (int) months;
        BigDecimal annualRate = plan.getInterestRate()
                .divide(BigDecimal.valueOf(100), 12, RoundingMode.HALF_UP);
        BigDecimal monthlyRate = annualRate.divide(BigDecimal.valueOf(12), 12, RoundingMode.HALF_UP);

        BigDecimal totalContribution;
        BigDecimal interest;

        switch (plan.getType()) {
            case TIME_DEPOSIT -> {
                totalContribution = plan.getPrincipalAmount();
                interest = (plan.getInterestType() == InterestType.COMPOUND)
                        ? compoundInterestLump(totalContribution, monthlyRate, n)
                        : simpleInterestLump(totalContribution, annualRate, n);
            }
            case INSTALLMENT_SAVINGS -> {
                totalContribution = plan.getMonthlyContribution().multiply(BigDecimal.valueOf(n));
                interest = (plan.getInterestType() == InterestType.COMPOUND)
                        ? compoundInterestInstallment(plan.getMonthlyContribution(), monthlyRate, n)
                        : simpleInterestInstallment(plan.getMonthlyContribution(), annualRate, n);
            }
            default -> { // FREE_SAVINGS — 권장 월납입액 기준 추정
                totalContribution = plan.getMonthlyContribution().multiply(BigDecimal.valueOf(n));
                interest = simpleInterestInstallment(plan.getMonthlyContribution(), annualRate, n);
            }
        }

        BigDecimal taxRate = switch (plan.getTaxType()) {
            case TAXABLE -> new BigDecimal("0.154");
            case PREFERENTIAL -> new BigDecimal("0.095");
            case TAX_FREE -> BigDecimal.ZERO;
        };
        BigDecimal tax = interest.multiply(taxRate).setScale(0, RoundingMode.HALF_UP);
        interest = interest.setScale(0, RoundingMode.HALF_UP);
        BigDecimal payout = totalContribution.add(interest).subtract(tax);
        return new Result(totalContribution, interest, tax, payout);
    }

    // ── 정기예금 (Lump-sum) ──
    private static BigDecimal simpleInterestLump(BigDecimal p, BigDecimal annualRate, int months) {
        // I = P * r * (n/12)
        return p.multiply(annualRate).multiply(BigDecimal.valueOf(months))
                .divide(BigDecimal.valueOf(12), 4, RoundingMode.HALF_UP);
    }

    private static BigDecimal compoundInterestLump(BigDecimal p, BigDecimal monthlyRate, int months) {
        // FV = P * (1+r)^n  →  I = FV - P
        BigDecimal pow = BigDecimal.ONE;
        BigDecimal base = BigDecimal.ONE.add(monthlyRate);
        for (int i = 0; i < months; i++) pow = pow.multiply(base);
        return p.multiply(pow).subtract(p);
    }

    // ── 정기적금 (월 균등 납입) ──
    private static BigDecimal simpleInterestInstallment(BigDecimal monthly, BigDecimal annualRate, int months) {
        // 단리 적금 이자 = 월납입 * 연이자율/12 * (n*(n+1)/2)
        BigDecimal monthlyRate = annualRate.divide(BigDecimal.valueOf(12), 12, RoundingMode.HALF_UP);
        BigDecimal sumMonths = BigDecimal.valueOf((long) months * (months + 1) / 2);
        return monthly.multiply(monthlyRate).multiply(sumMonths);
    }

    private static BigDecimal compoundInterestInstallment(BigDecimal monthly, BigDecimal monthlyRate, int months) {
        // FV(annuity-due) = M * ((1+r)^n - 1)/r * (1+r)
        if (monthlyRate.signum() == 0) return BigDecimal.ZERO;
        BigDecimal base = BigDecimal.ONE.add(monthlyRate);
        BigDecimal pow = BigDecimal.ONE;
        for (int i = 0; i < months; i++) pow = pow.multiply(base);
        BigDecimal fv = monthly.multiply(pow.subtract(BigDecimal.ONE))
                .divide(monthlyRate, 4, RoundingMode.HALF_UP)
                .multiply(base);
        BigDecimal totalContribution = monthly.multiply(BigDecimal.valueOf(months));
        return fv.subtract(totalContribution);
    }
}
