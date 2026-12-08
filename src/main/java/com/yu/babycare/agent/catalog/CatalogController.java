package com.yu.babycare.agent.catalog;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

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
    public List<InventoryResponse> inventory(@RequestParam String storeId) {
        if (storeId.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "storeId must not be blank");
        }
        return catalogService.inventory(storeId);
    }
}
