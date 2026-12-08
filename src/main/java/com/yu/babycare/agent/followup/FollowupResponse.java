package com.yu.babycare.agent.followup;

import java.time.Instant;

public record FollowupResponse(
        String id,
        String orderId,
        String customerId,
        String title,
        String detail,
        String channel,
        Instant dueAt,
        String status,
        Instant completedAt) {
}