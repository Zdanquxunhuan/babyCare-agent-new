package com.yu.babycare.agent.catalog;

import java.time.Instant;

public record InventoryResponse(
        String storeId,
        Long productId,
        String sku,
        String productName,
        int available,
        int locked,
        int inTransit,
        Instant asOf) {
}
