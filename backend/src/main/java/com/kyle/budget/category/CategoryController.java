package com.kyle.budget.category;

import com.kyle.budget.auth.CurrentUser;
import com.kyle.budget.auth.jwt.AuthPrincipal;
import com.kyle.budget.category.dto.CategoryDtos.Request;
import com.kyle.budget.category.dto.CategoryDtos.Response;
import com.kyle.budget.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @GetMapping
    public ApiResponse<List<Response>> list(@CurrentUser AuthPrincipal principal) {
        return ApiResponse.ok(categoryService.list(principal.userId()));
    }

    @PostMapping
    public ApiResponse<Response> create(@CurrentUser AuthPrincipal principal,
                                        @Valid @RequestBody Request req) {
        return ApiResponse.ok(categoryService.create(principal.userId(), req));
    }

    @PutMapping("/{id}")
    public ApiResponse<Response> update(@CurrentUser AuthPrincipal principal,
                                        @PathVariable Long id,
                                        @Valid @RequestBody Request req) {
        return ApiResponse.ok(categoryService.update(principal.userId(), id, req));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@CurrentUser AuthPrincipal principal,
                                    @PathVariable Long id) {
        categoryService.delete(principal.userId(), id);
        return ApiResponse.ok();
    }
}
