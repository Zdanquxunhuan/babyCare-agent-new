package com.yu.babycare.agent.catalog;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface InventoryRepository extends JpaRepository<InventoryEntity, Long> {

    List<InventoryEntity> findByStoreIdOrderByProductIdAsc(String storeId);
}
