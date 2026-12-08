package com.yu.babycare.agent.model;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("babycare.model")
public record ModelProperties(
        boolean enabled,
        String baseUrl,
        String apiKey,
        String model,
        int timeoutSeconds) {

    public ModelProperties {
        if (baseUrl == null || baseUrl.isBlank()) {
            baseUrl = "https://api.deepseek.com/v1";
        }
        if (model == null || model.isBlank()) {
            model = "deepseek-chat";
        }
        if (timeoutSeconds <= 0) {
            timeoutSeconds = 20;
        }
    }

    public boolean usable() {
        return enabled && apiKey != null && !apiKey.isBlank();
    }
}