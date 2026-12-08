package com.yu.babycare.agent.session;

import java.util.List;

import com.yu.babycare.agent.checkout.PlanResponse;

public record SessionSnapshotResponse(
        String id,
        String customerId,
        String storeId,
        String guideId,
        String phase,
        long lastEventId,
        PlanResponse plan,
        List<SessionEventResponse> events) {
}