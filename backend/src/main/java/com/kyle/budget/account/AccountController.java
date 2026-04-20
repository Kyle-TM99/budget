package com.kyle.budget.account;

import com.kyle.budget.account.dto.AccountDtos.Request;
import com.kyle.budget.account.dto.AccountDtos.Response;
import com.kyle.budget.auth.CurrentUser;
import com.kyle.budget.auth.jwt.AuthPrincipal;
import com.kyle.budget.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    @GetMapping
    public ApiResponse<List<Response>> list(@CurrentUser AuthPrincipal principal) {
        return ApiResponse.ok(accountService.list(principal.userId()));
    }

    @PostMapping
    public ApiResponse<Response> create(@CurrentUser AuthPrincipal principal,
                                        @Valid @RequestBody Request req) {
        return ApiResponse.ok(accountService.create(principal.userId(), req));
    }

    @PutMapping("/{id}")
    public ApiResponse<Response> update(@CurrentUser AuthPrincipal principal,
                                        @PathVariable Long id,
                                        @Valid @RequestBody Request req) {
        return ApiResponse.ok(accountService.update(principal.userId(), id, req));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@CurrentUser AuthPrincipal principal,
                                    @PathVariable Long id) {
        accountService.delete(principal.userId(), id);
        return ApiResponse.ok();
    }
}
