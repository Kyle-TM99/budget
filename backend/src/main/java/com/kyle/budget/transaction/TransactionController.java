package com.kyle.budget.transaction;

import com.kyle.budget.auth.CurrentUser;
import com.kyle.budget.auth.jwt.AuthPrincipal;
import com.kyle.budget.common.response.ApiResponse;
import com.kyle.budget.transaction.dto.TransactionDtos.Request;
import com.kyle.budget.transaction.dto.TransactionDtos.Response;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @GetMapping
    public ApiResponse<List<Response>> list(
            @CurrentUser AuthPrincipal principal,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(required = false) TransactionType type,
            @RequestParam(required = false) Long categoryId
    ) {
        return ApiResponse.ok(transactionService.search(principal.userId(), from, to, type, categoryId));
    }

    @PostMapping
    public ApiResponse<Response> create(@CurrentUser AuthPrincipal principal,
                                        @Valid @RequestBody Request req) {
        return ApiResponse.ok(transactionService.create(principal.userId(), req));
    }

    @PutMapping("/{id}")
    public ApiResponse<Response> update(@CurrentUser AuthPrincipal principal,
                                        @PathVariable Long id,
                                        @Valid @RequestBody Request req) {
        return ApiResponse.ok(transactionService.update(principal.userId(), id, req));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@CurrentUser AuthPrincipal principal,
                                    @PathVariable Long id) {
        transactionService.delete(principal.userId(), id);
        return ApiResponse.ok();
    }
}
