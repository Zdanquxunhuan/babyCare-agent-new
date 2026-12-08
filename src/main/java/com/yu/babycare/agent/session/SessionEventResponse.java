package com.yu.babycare.agent.session;

import java.time.Instant;

import tools.jackson.databind.JsonNode;

public record SessionEventResponse(long seq, String type, JsonNode payload, Instant createdAt) {
}
