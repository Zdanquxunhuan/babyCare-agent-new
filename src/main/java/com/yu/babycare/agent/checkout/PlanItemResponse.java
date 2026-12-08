package com.yu.babycare.agent.checkout;

import java.math.BigDecimal;
import java.util.List;

public record PlanItemResponse(String sku, String name, String spec, BigDecimal price, int qty) {
}