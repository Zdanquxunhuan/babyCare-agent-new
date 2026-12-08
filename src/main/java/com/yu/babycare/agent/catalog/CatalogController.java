package com.yu.babycare.agent.catalog;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.yu.babycare.agent.context.StoreContext;

@RestController
@RequestMapping("/api")
public class CatalogController {

    private final CatalogService catalogService;
    private final StoreContext storeContext;

    public CatalogController(CatalogService catalogService, StoreContext storeContext) {
        this.catalogService = catalogService;
        this.storeContext = storeContext;
    }

    @GetMapping("/products")
    public List<ProductResponse> products(
            @RequestParam(required = false) String category,
            @RequestParam(required = false, name = "q") String query) {
        return catalogService.products(category, query);
    }

    @GetMapping("/inventory")
    public List<InventoryResponse> inventory(@RequestParam(required = false) String storeId) {
        String resolved = storeId == null ? storeContext.storeId() : storeId.trim();
        if (resolved.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "storeId must not be blank");
        }
        return catalogService.inventory(resolved);
    }
}
