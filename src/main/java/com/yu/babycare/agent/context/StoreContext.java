package com.yu.babycare.agent.context;

import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestAttributes;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

/**
 * 当前请求的门店上下文。M2 阶段由网关注入的请求头模拟已登录门店；
 * 接入真实登录后，只需替换这里的解析逻辑，调用方不变。
 */
@Component
public class StoreContext {

    public static final String STORE_HEADER = "X-Store-Id";
    public static final String GUIDE_HEADER = "X-Guide-Id";
    public static final String DEFAULT_STORE = "store-001";
    public static final String DEFAULT_GUIDE = "guide-001";

    public String storeId() {
        return header(STORE_HEADER, DEFAULT_STORE);
    }

    public String guideId() {
        return header(GUIDE_HEADER, DEFAULT_GUIDE);
    }

    public String storeName() {
        String store = storeId();
        if (DEFAULT_STORE.equals(store)) {
            return "杭州 · 万象城店";
        }
        return "门店 " + store;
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