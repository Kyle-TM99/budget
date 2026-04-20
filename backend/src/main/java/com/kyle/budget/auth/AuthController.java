package com.kyle.budget.auth;

import com.kyle.budget.auth.dto.AuthDtos.LoginRequest;
import com.kyle.budget.auth.dto.AuthDtos.MeResponse;
import com.kyle.budget.auth.dto.AuthDtos.SignupRequest;
import com.kyle.budget.auth.dto.AuthDtos.TokenResponse;
import com.kyle.budget.auth.jwt.AuthPrincipal;
import com.kyle.budget.common.response.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/signup")
    public ApiResponse<TokenResponse> signup(@Valid @RequestBody SignupRequest req) {
        return ApiResponse.ok(authService.signup(req));
    }

    @PostMapping("/login")
    public ApiResponse<TokenResponse> login(@Valid @RequestBody LoginRequest req) {
        return ApiResponse.ok(authService.login(req));
    }

    @GetMapping("/me")
    public ApiResponse<MeResponse> me(@CurrentUser AuthPrincipal principal) {
        return ApiResponse.ok(authService.me(principal.userId()));
    }
}
