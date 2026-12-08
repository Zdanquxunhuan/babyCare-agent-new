package com.yu.babycare.agent.model;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

/**
 * OpenAI 兼容的 /chat/completions 调用。仅在配置了 apiKey 时启用；
 * 任何失败都回退到规则文案，不让页面因为模型不可用而中断。
 */
@Component
@Primary
public class OpenAiCompatibleModelGateway implements ModelGateway {

    private static final Logger log = LoggerFactory.getLogger(OpenAiCompatibleModelGateway.class);

    private final ModelProperties properties;
    private final RuleBasedModelGateway fallback;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    public OpenAiCompatibleModelGateway(
            ModelProperties properties,
            RuleBasedModelGateway fallback,
            ObjectMapper objectMapper) {
        this.properties = properties;
        this.fallback = fallback;
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(properties.timeoutSeconds()))
                .build();
    }

    @Override
    public String reply(ReplyContext context) {
        if (!properties.usable()) {
            return fallback.reply(context);
        }
        try {
            String body = objectMapper.writeValueAsString(requestBody(context));
            HttpRequest request = HttpRequest.newBuilder(URI.create(trimSlash(properties.baseUrl()) + "/chat/completions"))
                    .timeout(Duration.ofSeconds(properties.timeoutSeconds()))
                    .header("Content-Type", "application/json")
                    .header("Authorization", "Bearer " + properties.apiKey())
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.warn("model: non-2xx {} from {}", response.statusCode(), properties.baseUrl());
                return fallback.reply(context);
            }

            JsonNode root = objectMapper.readTree(response.body());
            String content = root.path("choices").path(0).path("message").path("content").asString("");
            return content == null || content.isBlank() ? fallback.reply(context) : content.trim();
        } catch (Exception exception) {
            log.warn("model: call failed, falling back to rules: {}", exception.getMessage());
            return fallback.reply(context);
        }
    }

    private java.util.Map<String, Object> requestBody(ReplyContext context) {
        String system = """
                你是母婴门店导购的助手。只根据给定事实写一句话结论，不超过 3 行。
                不得编造价格、库存、医疗诊断或“不过敏”的承诺。用简体中文，语气是导购对同事说话。
                """;
        String user = "顾客：" + context.customerName()
                + "；宝宝：" + context.babyAge()
                + "；关注：" + context.focus()
                + "；候选：" + String.join("、", context.candidateNames())
                + "；置信度：" + context.confidence() + "%"
                + "；待确认：" + String.join("、", context.gaps());

        return java.util.Map.of(
                "model", properties.model(),
                "temperature", 0.2,
                "max_tokens", 220,
                "messages", List.of(
                        java.util.Map.of("role", "system", "content", system),
                        java.util.Map.of("role", "user", "content", user)));
    }

    private static String trimSlash(String value) {
        return value.endsWith("/") ? value.substring(0, value.length() - 1) : value;
    }
}