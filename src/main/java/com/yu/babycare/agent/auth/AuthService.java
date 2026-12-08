package com.yu.babycare.agent.auth;

import java.time.Instant;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final UserRepository users;
    private final TokenService tokens;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public AuthService(UserRepository users, TokenService tokens) {
        this.users = users;
        this.tokens = tokens;
    }

    public LoginResponse login(LoginRequest request) {
        if (request == null || request.username() == null || request.password() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "username and password are required");
        }
        UserRepository.UserRow user = users.findByUsername(request.username().trim())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "invalid credentials"));

        if (!user.enabled() || !encoder.matches(request.password(), user.passwordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "invalid credentials");
        }

        long expiresAt = Instant.now().getEpochSecond() + tokens.ttlSeconds();
        String token = tokens.issue(new TokenService.Claims(
                user.id(), user.storeId(), user.guideId(), user.role(), user.displayName(), expiresAt));

        return new LoginResponse(token, user.id(), user.displayName(), user.role(), user.storeId(), expiresAt);
    }

    public LoginResponse current(String authorization) {
        TokenService.Claims claims = requireClaims(authorization);
        return new LoginResponse(null, claims.userId(), claims.displayName(), claims.role(), claims.storeId(), claims.expiresAt());
    }

    public TokenService.Claims requireClaims(String authorization) {
        return tokens.verify(bearer(authorization))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "authentication required"));
    }

    public TokenService.Claims claimsOrNull(String authorization) {
        return tokens.verify(bearer(authorization)).orElse(null);
    }

    public static String bearer(String authorization) {
        if (authorization == null) {
            return null;
        }
        String value = authorization.trim();
        if (value.regionMatches(true, 0, "Bearer ", 0, 7)) {
            return value.substring(7).trim();
        }
        return null;
    }
}