package com.yu.babycare.agent.catalog;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CatalogService {

    private final ProductRepository productRepository;
    private final InventoryRepository inventoryRepository;

    public CatalogService(ProductRepository productRepository, InventoryRepository inventoryRepository) {
        this.productRepository = productRepository;
        this.inventoryRepository = inventoryRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> products(String category, String query) {
        String normalizedCategory = category == null ? "" : category.trim();
        String normalizedQuery = query == null ? "" : query.trim().toLowerCase(Locale.ROOT);

        return productRepository.findByStatusOrderByIdAsc("ACTIVE").stream()
                .filter(product -> normalizedCategory.isEmpty() || product.getCategory().equalsIgnoreCase(normalizedCategory))
                .filter(product -> normalizedQuery.isEmpty()
                        || product.getName().toLowerCase(Locale.ROOT).contains(normalizedQuery)
                        || product.getSpec().toLowerCase(Locale.ROOT).contains(normalizedQuery)
                        || product.getBrand().toLowerCase(Locale.ROOT).contains(normalizedQuery))
                .map(CatalogService::toProductResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<InventoryResponse> inventory(String storeId) {
        List<InventoryEntity> inventory = inventoryRepository.findByStoreIdOrderByProductIdAsc(storeId);
        Map<Long, ProductEntity> products = new LinkedHashMap<>();
        productRepository.findAllById(inventory.stream().map(InventoryEntity::getProductId).toList())
                .forEach(product -> products.put(product.getId(), product));

        return inventory.stream()
                .filter(row -> products.containsKey(row.getProductId()))
                .map(row -> {
                    ProductEntity product = products.get(row.getProductId());
                    return new InventoryResponse(
                            row.getStoreId(),
                            product.getId(),
                            product.getSku(),
                            product.getName(),
                            row.getAvailable(),
                            row.getLocked(),
                            row.getInTransit(),
                            row.getAsOf());
                })
                .toList();
    }

    private static ProductResponse toProductResponse(ProductEntity product) {
        List<String> tags = product.getTags().isBlank()
                ? List.of()
                : List.of(product.getTags().split(",")).stream().map(String::trim).filter(tag -> !tag.isEmpty()).toList();

        return new ProductResponse(
                product.getId(),
                product.getSku(),
                product.getName(),
                product.getSpec(),
                product.getPrice(),
                product.getCategory(),
                product.getBrand(),
                product.getStage(),
                tags,
                product.getStatus());
    }
}
