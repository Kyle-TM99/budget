package com.kyle.budget.auth;

import com.kyle.budget.auth.dto.AuthDtos.LoginRequest;
import com.kyle.budget.auth.dto.AuthDtos.MeResponse;
import com.kyle.budget.auth.dto.AuthDtos.SignupRequest;
import com.kyle.budget.auth.dto.AuthDtos.TokenResponse;
import com.kyle.budget.auth.jwt.JwtTokenProvider;
import com.kyle.budget.common.exception.BusinessException;
import com.kyle.budget.user.User;
import com.kyle.budget.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    @Transactional
    public TokenResponse signup(SignupRequest req) {
        if (userRepository.existsByEmail(req.email())) {
            throw BusinessException.conflict("Email already registered");
        }
        User user = User.builder()
                .email(req.email())
                .passwordHash(passwordEncoder.encode(req.password()))
                .nickname(req.nickname())
                .build();
        userRepository.save(user);
        return issue(user);
    }

    @Transactional(readOnly = true)
    public TokenResponse login(LoginRequest req) {
        User user = userRepository.findByEmail(req.email())
                .orElseThrow(() -> BusinessException.unauthorized("Invalid credentials"));
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw BusinessException.unauthorized("Invalid credentials");
        }
        return issue(user);
    }

    @Transactional(readOnly = true)
    public MeResponse me(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> BusinessException.notFound("User"));
        return new MeResponse(user.getId(), user.getEmail(), user.getNickname());
    }

    private TokenResponse issue(User user) {
        String token = tokenProvider.createToken(user.getId(), user.getEmail());
        return new TokenResponse(token, tokenProvider.getExpirationMinutes(),
                new MeResponse(user.getId(), user.getEmail(), user.getNickname()));
    }
}
