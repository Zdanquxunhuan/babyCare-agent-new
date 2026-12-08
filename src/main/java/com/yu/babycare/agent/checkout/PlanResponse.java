package com.yu.babycare.agent.checkout;

import java.math.BigDecimal;
import java.util.List;

public record PlanResponse(List<PlanItemResponse> items, BigDecimal subtotal, BigDecimal discount, BigDecimal total) {

    public static PlanResponse empty() {
        return new PlanResponse(List.of(), BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO);
    }
}