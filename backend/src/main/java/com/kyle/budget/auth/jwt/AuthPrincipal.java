package com.kyle.budget.auth.jwt;

public record AuthPrincipal(Long userId, String email) {
}
