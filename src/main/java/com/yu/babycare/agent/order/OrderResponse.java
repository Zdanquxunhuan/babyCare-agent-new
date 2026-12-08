package com.yu.babycare.agent.order;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderResponse(
        String id,
        String customerId,
        String customerName,
        String customerLevel,
        List<OrderItemResponse> items,
        BigDecimal subtotal,
        BigDecimal discount,
        BigDecimal total,
        String status,
        String payment,
        String pickup,
        String cashier,
        Instant createdAt,
        String timeLabel) {
}
