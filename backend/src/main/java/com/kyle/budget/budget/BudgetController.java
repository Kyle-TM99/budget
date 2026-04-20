package com.kyle.budget.budget;

import com.kyle.budget.auth.CurrentUser;
import com.kyle.budget.auth.jwt.AuthPrincipal;
import com.kyle.budget.budget.dto.BudgetDtos.Request;
import com.kyle.budget.budget.dto.BudgetDtos.Response;
import com.kyle.budget.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/budgets")
@RequiredArgsConstructor
public class BudgetController {

    private final BudgetService budgetService;

    @GetMapping
    public ApiResponse<List<Response>> list(
            @CurrentUser AuthPrincipal principal,
            @RequestParam(required = false) Integer year,
            @RequestParam(required = false) Integer month
    ) {
        LocalDate now = LocalDate.now();
        int y = year == null ? now.getYear() : year;
        int m = month == null ? now.getMonthValue() : month;
        return ApiResponse.ok(budgetService.list(principal.userId(), y, m));
    }

    @PostMapping
    public ApiResponse<Response> upsert(@CurrentUser AuthPrincipal principal,
                                        @Valid @RequestBody Request req) {
        return ApiResponse.ok(budgetService.upsert(principal.userId(), req));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@CurrentUser AuthPrincipal principal,
                                    @PathVariable Long id) {
        budgetService.delete(principal.userId(), id);
        return ApiResponse.ok();
    }
}
