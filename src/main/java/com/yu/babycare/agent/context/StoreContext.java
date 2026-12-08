package com.yu.babycare.agent.context;

import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestAttributes;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import com.yu.babycare.agent.auth.AuthFilter;
import com.yu.babycare.agent.auth.TokenService;

/**
 * 当前请求的门店上下文。
 * 优先级：登录令牌 > 请求头 > 默认值。接真实登录后只需替换令牌来源。
 */
@Component
public class StoreContext {

    public static final String STORE_HEADER = "X-Store-Id";
    public static final String GUIDE_HEADER = "X-Guide-Id";
    public static final String DEFAULT_STORE = "store-001";
    public static final String DEFAULT_GUIDE = "guide-001";

    public String storeId() {
        TokenService.Claims claims = claims();
        if (claims != null && claims.storeId() != null && !claims.storeId().isBlank()) {
            return claims.storeId();
        }
        return header(STORE_HEADER, DEFAULT_STORE);
    }

    public String guideId() {
        TokenService.Claims claims = claims();
        if (claims != null && claims.guideId() != null && !claims.guideId().isBlank()) {
            return claims.guideId();
        }
        return header(GUIDE_HEADER, DEFAULT_GUIDE);
    }

    public String role() {
        TokenService.Claims claims = claims();
        return claims == null ? "ANONYMOUS" : claims.role();
    }

    public String storeName() {
        String store = storeId();
        if (DEFAULT_STORE.equals(store)) {
            return "杭州 · 万象城店";
        }
        return "门店 " + store;
    }

    private TokenService.Claims claims() {
        RequestAttributes attributes = RequestContextHolder.getRequestAttributes();
        if (attributes == null) {
            return null;
        }
        Object value = attributes.getAttribute(AuthFilter.CLAIMS_ATTRIBUTE, RequestAttributes.SCOPE_REQUEST);
        return value instanceof TokenService.Claims claims ? claims : null;
    }

    private String header(String name, String fallback) {
        RequestAttributes attributes = RequestContextHolder.getRequestAttributes();
        if (!(attributes instanceof ServletRequestAttributes servletAttributes)) {
            return fallback;
        }
        String value = servletAttributes.getRequest().getHeader(name);
        return value == null || value.isBlank() ? fallback : value.trim();
    }
}