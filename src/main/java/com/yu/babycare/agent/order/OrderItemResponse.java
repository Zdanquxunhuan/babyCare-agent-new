package com.yu.babycare.agent.order;

import java.math.BigDecimal;

public record OrderItemResponse(
        String productId,
        String name,
        String spec,
        BigDecimal price,
        int qty,
        String tone) {
}
