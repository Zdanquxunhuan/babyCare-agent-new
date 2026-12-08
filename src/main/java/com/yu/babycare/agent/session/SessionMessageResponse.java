package com.yu.babycare.agent.session;

public record SessionMessageResponse(String sessionId, String phase, long lastEventId) {
}
