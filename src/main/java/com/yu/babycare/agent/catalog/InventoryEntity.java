package com.yu.babycare.agent.catalog;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "inventory")
public class InventoryEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "store_id", nullable = false)
    private String storeId;

    @Column(name = "product_id", nullable = false)
    private Long productId;

    @Column(nullable = false)
    private int available;

    @Column(nullable = false)
    private int locked;

    @Column(name = "in_transit", nullable = false)
    private int inTransit;

    @Column(name = "as_of", nullable = false)
    private Instant asOf;

    protected InventoryEntity() {
    }

    public Long getId() {
        return id;
    }

    public String getStoreId() {
        return storeId;
    }

    public Long getProductId() {
        return productId;
    }

    public int getAvailable() {
        return available;
    }

    public int getLocked() {
        return locked;
    }

    public int getInTransit() {
        return inTransit;
    }

    public Instant getAsOf() {
        return asOf;
    }
}
