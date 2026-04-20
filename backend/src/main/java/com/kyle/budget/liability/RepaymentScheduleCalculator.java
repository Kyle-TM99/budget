package com.kyle.budget.liability;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

/**
 * 상환 스케줄을 미리 계산하는 유틸. (실제 상환 내역과 별개로 시뮬레이션 용도)
 *
 * 모든 금액은 KRW 기준으로 소수점 0자리(원 단위)로 반올림합니다.
 */
public final class RepaymentScheduleCalculator {

    public record Row(
            int seq,
            LocalDate dueDate,
            BigDecimal principal,
            BigDecimal interest,
            BigDecimal total,
            BigDecimal balance
    ) {}

    private RepaymentScheduleCalculator() {}

    public static List<Row> calculate(Liability liability) {
        if (liability.getMaturityDate() == null) {
            return List.of();
        }
        long months = ChronoUnit.MONTHS.between(
                liability.getStartedOn().withDayOfMonth(1),
                liability.getMaturityDate().withDayOfMonth(1));
        if (months <= 0) return List.of();

        int n = (int) months;
        BigDecimal principal = liability.getPrincipalAmount();
        // 월 이자율 = 연이자율(%) / 12 / 100
        BigDecimal monthlyRate = liability.getInterestRate()
                .divide(new BigDecimal("1200"), 12, RoundingMode.HALF_UP);
        int day = liability.getPaymentDay() == null ? liability.getStartedOn().getDayOfMonth() : liability.getPaymentDay();

        return switch (liability.getRepaymentMethod()) {
            case EQUAL_PAYMENT -> equalPayment(principal, monthlyRate, n, liability.getStartedOn(), day);
            case EQUAL_PRINCIPAL -> equalPrincipal(principal, monthlyRate, n, liability.getStartedOn(), day);
            case INTEREST_ONLY -> interestOnly(principal, monthlyRate, n, liability.getStartedOn(), day);
            case LUMP_SUM -> lumpSum(principal, monthlyRate, n, liability.getStartedOn(), day);
        };
    }

    private static List<Row> equalPayment(BigDecimal principal, BigDecimal r, int n,
                                          LocalDate start, int day) {
        // 월납입금 = P * r * (1+r)^n / ((1+r)^n - 1)
        BigDecimal payment;
        if (r.signum() == 0) {
            payment = principal.divide(BigDecimal.valueOf(n), 0, RoundingMode.HALF_UP);
        } else {
            BigDecimal pow = pow(BigDecimal.ONE.add(r), n);
            payment = principal.multiply(r).multiply(pow)
                    .divide(pow.subtract(BigDecimal.ONE), 0, RoundingMode.HALF_UP);
        }

        List<Row> rows = new ArrayList<>();
        BigDecimal balance = principal;
        for (int i = 1; i <= n; i++) {
            BigDecimal interest = balance.multiply(r).setScale(0, RoundingMode.HALF_UP);
            BigDecimal pay = i == n ? balance.add(interest) : payment;
            BigDecimal princ = pay.subtract(interest);
            balance = balance.subtract(princ);
            if (balance.signum() < 0) balance = BigDecimal.ZERO;
            rows.add(new Row(i, dueDate(start, i, day), princ, interest, pay, balance));
        }
        return rows;
    }

    private static List<Row> equalPrincipal(BigDecimal principal, BigDecimal r, int n,
                                            LocalDate start, int day) {
        BigDecimal monthlyPrincipal = principal.divide(BigDecimal.valueOf(n), 0, RoundingMode.HALF_UP);
        List<Row> rows = new ArrayList<>();
        BigDecimal balance = principal;
        for (int i = 1; i <= n; i++) {
            BigDecimal interest = balance.multiply(r).setScale(0, RoundingMode.HALF_UP);
            BigDecimal princ = i == n ? balance : monthlyPrincipal;
            BigDecimal pay = princ.add(interest);
            balance = balance.subtract(princ);
            if (balance.signum() < 0) balance = BigDecimal.ZERO;
            rows.add(new Row(i, dueDate(start, i, day), princ, interest, pay, balance));
        }
        return rows;
    }

    private static List<Row> interestOnly(BigDecimal principal, BigDecimal r, int n,
                                          LocalDate start, int day) {
        List<Row> rows = new ArrayList<>();
        BigDecimal balance = principal;
        for (int i = 1; i <= n; i++) {
            BigDecimal interest = balance.multiply(r).setScale(0, RoundingMode.HALF_UP);
            BigDecimal princ = i == n ? balance : BigDecimal.ZERO;
            BigDecimal pay = princ.add(interest);
            balance = balance.subtract(princ);
            if (balance.signum() < 0) balance = BigDecimal.ZERO;
            rows.add(new Row(i, dueDate(start, i, day), princ, interest, pay, balance));
        }
        return rows;
    }

    private static List<Row> lumpSum(BigDecimal principal, BigDecimal r, int n,
                                     LocalDate start, int day) {
        BigDecimal totalInterest = principal.multiply(r).multiply(BigDecimal.valueOf(n))
                .setScale(0, RoundingMode.HALF_UP);
        return List.of(new Row(1, dueDate(start, n, day),
                principal, totalInterest, principal.add(totalInterest), BigDecimal.ZERO));
    }

    private static BigDecimal pow(BigDecimal base, int exp) {
        BigDecimal result = BigDecimal.ONE;
        for (int i = 0; i < exp; i++) result = result.multiply(base);
        return result;
    }

    private static LocalDate dueDate(LocalDate start, int monthsLater, int day) {
        LocalDate target = start.plusMonths(monthsLater).withDayOfMonth(1);
        int max = target.lengthOfMonth();
        return target.withDayOfMonth(Math.min(day, max));
    }
}
