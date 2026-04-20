package com.kyle.budget.savings;

import com.kyle.budget.auth.CurrentUser;
import com.kyle.budget.auth.jwt.AuthPrincipal;
import com.kyle.budget.common.response.ApiResponse;
import com.kyle.budget.savings.dto.SavingsDtos.*;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/savings")
@RequiredArgsConstructor
public class SavingsController {

    private final SavingsService savingsService;

    @GetMapping
    public ApiResponse<List<Summary>> list(@CurrentUser AuthPrincipal p) {
        return ApiResponse.ok(savingsService.list(p.userId()));
    }

    @GetMapping("/{id}")
    public ApiResponse<Detail> detail(@CurrentUser AuthPrincipal p, @PathVariable Long id) {
        return ApiResponse.ok(savingsService.detail(p.userId(), id));
    }

    @PostMapping
    public ApiResponse<Summary> create(@CurrentUser AuthPrincipal p, @Valid @RequestBody Request req) {
        return ApiResponse.ok(savingsService.create(p.userId(), req));
    }

    @PutMapping("/{id}")
    public ApiResponse<Summary> update(@CurrentUser AuthPrincipal p, @PathVariable Long id,
                                       @Valid @RequestBody Request req) {
        return ApiResponse.ok(savingsService.update(p.userId(), id, req));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@CurrentUser AuthPrincipal p, @PathVariable Long id) {
        savingsService.delete(p.userId(), id);
        return ApiResponse.ok();
    }

    @PostMapping("/{id}/close")
    public ApiResponse<Summary> close(@CurrentUser AuthPrincipal p, @PathVariable Long id) {
        return ApiResponse.ok(savingsService.close(p.userId(), id));
    }

    @PostMapping("/{id}/contributions")
    public ApiResponse<ContributionResponse> addContribution(@CurrentUser AuthPrincipal p,
                                                             @PathVariable Long id,
                                                             @Valid @RequestBody ContributionRequest req) {
        return ApiResponse.ok(savingsService.addContribution(p.userId(), id, req));
    }

    @DeleteMapping("/{id}/contributions/{contributionId}")
    public ApiResponse<Void> deleteContribution(@CurrentUser AuthPrincipal p,
                                                @PathVariable Long id,
                                                @PathVariable Long contributionId) {
        savingsService.deleteContribution(p.userId(), id, contributionId);
        return ApiResponse.ok();
    }
}
