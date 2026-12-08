package com.yu.babycare.agent.auth;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.Optional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import tools.jackson.databind.ObjectMapper;

/**
 * 轻量自包含令牌：base64url(payload).base64url(HMAC-SHA256)。
 * 不引入 JWT 库；接入正式身份系统时可整体替换。
 */
@Component
public class TokenService {

    private static final Logger log = LoggerFactory.getLogger(TokenService.class);
    private static final String DEFAULT_SECRET = "babycare-dev-secret";
    private static final long TTL_SECONDS = 12 * 60 * 60;

    private final ObjectMapper objectMapper;
    private final byte[] secret;

    public TokenService(ObjectMapper objectMapper, @Value("${babycare.auth.secret:" + DEFAULT_SECRET + "}") String secret) {
        this.objectMapper = objectMapper;
        this.secret = secret.getBytes(StandardCharsets.UTF_8);
        if (DEFAULT_SECRET.equals(secret)) {
            log.warn("auth: using the development token secret; set BABYCARE_AUTH_SECRET before deploying");
        }
    }

    public record Claims(String userId, String storeId, String guideId, String role, String displayName, long expiresAt) {
    }

    public String issue(Claims claims) {
        try {
            String payload = Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(objectMapper.writeValueAsBytes(claims));
            return payload + "." + sign(payload);
        } catch (Exception exception) {
            throw new IllegalStateException("cannot issue token", exception);
        }
    }

    public Optional<Claims> verify(String token) {
        if (token == null || token.isBlank()) {
            return Optional.empty();
        }
        int dot = token.lastIndexOf('.');
        if (dot <= 0) {
            return Optional.empty();
        }
        String payload = token.substring(0, dot);
        String signature = token.substring(dot + 1);
        if (!MessageDigest.isEqual(sign(payload).getBytes(StandardCharsets.UTF_8), signature.getBytes(StandardCharsets.UTF_8))) {
            return Optional.empty();
        }
        try {
            Claims claims = objectMapper.readValue(Base64.getUrlDecoder().decode(payload), Claims.class);
            if (claims.expiresAt() < Instant.now().getEpochSecond()) {
                return Optional.empty();
            }
            return Optional.of(claims);
        } catch (Exception exception) {
            return Optional.empty();
        }
    }

    public long ttlSeconds() {
        return TTL_SECONDS;
    }

    private String sign(String payload) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret, "HmacSHA256"));
            return Base64.getUrlEncoder().withoutPadding()
                    .encodeToString(mac.doFinal(payload.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception exception) {
            throw new IllegalStateException("cannot sign token", exception);
        }
    }
}