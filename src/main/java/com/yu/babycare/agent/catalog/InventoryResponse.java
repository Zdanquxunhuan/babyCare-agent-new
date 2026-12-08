package com.yu.babycare.agent.catalog;

import java.time.Instant;

public record InventoryResponse(
        Long productId,
        String sku,
        String productName,
        int available,
        int locked,
        int inTransit,
        Instant asOf) {
}
