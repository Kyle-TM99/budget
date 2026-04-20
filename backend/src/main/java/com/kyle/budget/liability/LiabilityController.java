package com.kyle.budget.liability;

import com.kyle.budget.auth.CurrentUser;
import com.kyle.budget.auth.jwt.AuthPrincipal;
import com.kyle.budget.common.response.ApiResponse;
import com.kyle.budget.liability.dto.LiabilityDtos.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/liabilities")
@RequiredArgsConstructor
public class LiabilityController {

    private final LiabilityService liabilityService;

    @GetMapping
    public ApiResponse<List<Summary>> list(@CurrentUser AuthPrincipal p) {
        return ApiResponse.ok(liabilityService.list(p.userId()));
    }

    @GetMapping("/{id}")
    public ApiResponse<Detail> detail(@CurrentUser AuthPrincipal p, @PathVariable Long id) {
        return ApiResponse.ok(liabilityService.detail(p.userId(), id));
    }

    @PostMapping
    public ApiResponse<Summary> create(@CurrentUser AuthPrincipal p, @Valid @RequestBody Request req) {
        return ApiResponse.ok(liabilityService.create(p.userId(), req));
    }

    @PutMapping("/{id}")
    public ApiResponse<Summary> update(@CurrentUser AuthPrincipal p, @PathVariable Long id,
                                       @Valid @RequestBody Request req) {
        return ApiResponse.ok(liabilityService.update(p.userId(), id, req));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@CurrentUser AuthPrincipal p, @PathVariable Long id) {
        liabilityService.delete(p.userId(), id);
        return ApiResponse.ok();
    }

    @PostMapping("/{id}/close")
    public ApiResponse<Summary> close(@CurrentUser AuthPrincipal p, @PathVariable Long id) {
        return ApiResponse.ok(liabilityService.close(p.userId(), id));
    }

    @PostMapping("/{id}/repayments")
    public ApiResponse<RepaymentResponse> addRepayment(@CurrentUser AuthPrincipal p,
                                                       @PathVariable Long id,
                                                       @Valid @RequestBody RepaymentRequest req) {
        return ApiResponse.ok(liabilityService.addRepayment(p.userId(), id, req));
    }

    @DeleteMapping("/{id}/repayments/{repaymentId}")
    public ApiResponse<Void> deleteRepayment(@CurrentUser AuthPrincipal p,
                                             @PathVariable Long id,
                                             @PathVariable Long repaymentId) {
        liabilityService.deleteRepayment(p.userId(), id, repaymentId);
        return ApiResponse.ok();
    }
}
