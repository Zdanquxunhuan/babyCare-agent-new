package com.yu.babycare.agent.session;

import java.util.List;

public record SessionSnapshotResponse(
        String id,
        String customerId,
        String phase,
        long lastEventId,
        List<SessionEventResponse> events) {
}
