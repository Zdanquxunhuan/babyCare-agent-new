package com.yu.babycare.agent.catalog;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class CatalogController {

    private final CatalogService catalogService;

    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping("/products")
    public List<ProductResponse> products(
            @RequestParam(required = false) String category,
            @RequestParam(required = false, name = "q") String query) {
        return catalogService.products(category, query);
    }

    @GetMapping("/inventory")
    public List<InventoryResponse> inventory(@RequestParam(defaultValue = "store-001") String storeId) {
        return catalogService.inventory(storeId);
    }
}
