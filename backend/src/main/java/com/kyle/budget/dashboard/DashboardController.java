package com.kyle.budget.dashboard;

import com.kyle.budget.account.AccountRepository;
import com.kyle.budget.auth.CurrentUser;
import com.kyle.budget.auth.jwt.AuthPrincipal;
import com.kyle.budget.common.response.ApiResponse;
import com.kyle.budget.liability.LiabilityService;
import com.kyle.budget.liability.dto.LiabilityDtos;
import com.kyle.budget.savings.SavingsService;
import com.kyle.budget.savings.dto.SavingsDtos;
import com.kyle.budget.transaction.Transaction;
import com.kyle.budget.transaction.TransactionRepository;
import com.kyle.budget.transaction.TransactionType;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final TransactionRepository transactionRepository;
    private final AccountRepository accountRepository;
    private final LiabilityService liabilityService;
    private final SavingsService savingsService;

    public record CategorySum(Long categoryId, BigDecimal amount) {}

    public record MonthlySummary(
            int year,
            int month,
            BigDecimal income,
            BigDecimal expense,
            BigDecimal net,
            List<CategorySum> byCategory
    ) {}

    public record NetWorth(
            BigDecimal assets,
            BigDecimal savingsAccumulated,
            BigDecimal liabilities,
            BigDecimal netWorth
    ) {}

    public record UpcomingItem(
            String kind,            // LIABILITY | SAVINGS
            Long refId,
            String name,
            LocalDate date,
            BigDecimal amount,
            int dDay
    ) {}

    public record Overview(
            MonthlySummary monthly,
            NetWorth netWorth,
            List<UpcomingItem> upcoming,    // 30일 이내 상환·만기·납입일
            List<LiabilityDtos.Summary> liabilities,
            List<SavingsDtos.Summary> savings
    ) {}

    @GetMapping("/summary")
    public ApiResponse<MonthlySummary> summary(
            @CurrentUser AuthPrincipal p,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month
    ) {
        return ApiResponse.ok(monthly(p.userId(), year, month));
    }

    @GetMapping("/overview")
    public ApiResponse<Overview> overview(
            @CurrentUser AuthPrincipal p,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month
    ) {
        Long userId = p.userId();
        MonthlySummary monthly = monthly(userId, year, month);

        BigDecimal assets = accountRepository.findAllByUserIdOrderByIdAsc(userId).stream()
                .map(a -> a.getInitialBalance() == null ? BigDecimal.ZERO : a.getInitialBalance())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<LiabilityDtos.Summary> liabilities = liabilityService.list(userId);
        BigDecimal liabilitySum = liabilities.stream()
                .filter(l -> !l.closed())
                .map(LiabilityDtos.Summary::currentBalance)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<SavingsDtos.Summary> savings = savingsService.list(userId);
        BigDecimal savingsAccumulated = savings.stream()
                .filter(s -> !s.closed())
                .map(SavingsDtos.Summary::accumulated)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal netWorthValue = assets.add(savingsAccumulated).subtract(liabilitySum);
        NetWorth netWorth = new NetWorth(assets, savingsAccumulated, liabilitySum, netWorthValue);

        LocalDate today = LocalDate.now();
        LocalDate horizon = today.plusDays(30);
        List<UpcomingItem> upcoming = new java.util.ArrayList<>();

        for (LiabilityDtos.Summary l : liabilities) {
            if (l.closed() || l.nextDueDate() == null) continue;
            if (!l.nextDueDate().isAfter(horizon)) {
                upcoming.add(new UpcomingItem(
                        "LIABILITY", l.id(), l.name(), l.nextDueDate(),
                        l.nextDueAmount() == null ? BigDecimal.ZERO : l.nextDueAmount(),
                        l.dDayToNextDue() == null ? 0 : l.dDayToNextDue()));
            }
        }
        for (SavingsDtos.Summary s : savings) {
            if (s.closed()) continue;
            if (!s.maturityDate().isAfter(horizon)) {
                upcoming.add(new UpcomingItem(
                        "SAVINGS", s.id(), s.name() + " 만기", s.maturityDate(),
                        s.expectedPayout(), s.dDayToMaturity() == null ? 0 : s.dDayToMaturity()));
            }
        }
        upcoming.sort(Comparator.comparing(UpcomingItem::date));

        return ApiResponse.ok(new Overview(monthly, netWorth, upcoming, liabilities, savings));
    }

    private MonthlySummary monthly(Long userId, Integer year, Integer month) {
        YearMonth ym = (year != null && month != null) ? YearMonth.of(year, month) : YearMonth.now();
        LocalDate from = ym.atDay(1);
        LocalDate to = ym.atEndOfMonth();

        List<Transaction> txs = transactionRepository.search(userId, from, to, null, null);

        BigDecimal income = BigDecimal.ZERO;
        BigDecimal expense = BigDecimal.ZERO;
        Map<Long, BigDecimal> byCat = new LinkedHashMap<>();

        for (Transaction t : txs) {
            if (t.getType() == TransactionType.INCOME) {
                income = income.add(t.getAmount());
            } else if (t.getType() == TransactionType.EXPENSE) {
                expense = expense.add(t.getAmount());
            }
            if (t.getCategoryId() != null) {
                byCat.merge(t.getCategoryId(), t.getAmount(), BigDecimal::add);
            }
        }

        List<CategorySum> byCategory = byCat.entrySet().stream()
                .map(e -> new CategorySum(e.getKey(), e.getValue()))
                .toList();

        return new MonthlySummary(ym.getYear(), ym.getMonthValue(),
                income, expense, income.subtract(expense), byCategory);
    }
}
