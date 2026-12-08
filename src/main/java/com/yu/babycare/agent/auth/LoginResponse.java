package com.yu.babycare.agent.auth;

public record LoginResponse(String token, String userId, String displayName, String role, String storeId, long expiresAt) {
}