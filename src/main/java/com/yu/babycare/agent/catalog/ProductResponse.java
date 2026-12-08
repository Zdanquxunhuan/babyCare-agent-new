package com.yu.babycare.agent.catalog;

import java.math.BigDecimal;
import java.util.List;

public record ProductResponse(
        Long id,
        String sku,
        String name,
        String spec,
        BigDecimal price,
        String category,
        String brand,
        String stage,
        List<String> tags,
        String status) {
}
