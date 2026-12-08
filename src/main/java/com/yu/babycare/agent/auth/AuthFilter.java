package com.yu.babycare.agent.auth;

import java.io.IOException;
import java.nio.charset.StandardCharsets;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class AuthFilter extends OncePerRequestFilter {

    public static final String CLAIMS_ATTRIBUTE = "babycare.auth.claims";

    private final AuthService authService;
    private final boolean required;

    public AuthFilter(AuthService authService,
                      @Value("${babycare.auth.required:true}") boolean required) {
        this.authService = authService;
        this.required = required;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI();
        return !path.startsWith("/api/")
                || path.equals("/api/auth/login")
                || path.equals("/api/health");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String authorization = request.getHeader("Authorization");
        TokenService.Claims claims = authService.claimsOrNull(authorization);

        if (claims == null) {
            if (required) {
                response.setStatus(HttpStatus.UNAUTHORIZED.value());
                response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                response.setCharacterEncoding(StandardCharsets.UTF_8.name());
                response.getWriter().write("{\"error\":\"authentication required\"}");
                return;
            }
        } else {
            request.setAttribute(CLAIMS_ATTRIBUTE, claims);
        }

        chain.doFilter(request, response);
    }
}