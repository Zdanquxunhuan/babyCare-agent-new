INSERT INTO inventory (store_id, product_id, available, locked, in_transit, as_of)
SELECT 'store-001', id, 24, 0, 0, now() FROM product WHERE sku = 'BC-DIAPER-001'
AND NOT EXISTS (SELECT 1 FROM inventory i WHERE i.store_id = 'store-001' AND i.product_id = product.id);

INSERT INTO inventory (store_id, product_id, available, locked, in_transit, as_of)
SELECT 'store-001', id, 36, 0, 0, now() FROM product WHERE sku = 'BC-WIPE-001'
AND NOT EXISTS (SELECT 1 FROM inventory i WHERE i.store_id = 'store-001' AND i.product_id = product.id);

INSERT INTO inventory (store_id, product_id, available, locked, in_transit, as_of)
SELECT 'store-001', id, 3, 0, 0, now() FROM product WHERE sku = 'BC-BLANKET-001'
AND NOT EXISTS (SELECT 1 FROM inventory i WHERE i.store_id = 'store-001' AND i.product_id = product.id);

INSERT INTO inventory (store_id, product_id, available, locked, in_transit, as_of)
SELECT 'store-001', id, 18, 0, 0, now() FROM product WHERE sku = 'BC-FOOD-001'
AND NOT EXISTS (SELECT 1 FROM inventory i WHERE i.store_id = 'store-001' AND i.product_id = product.id);

INSERT INTO inventory (store_id, product_id, available, locked, in_transit, as_of)
SELECT 'store-001', id, 9, 0, 0, now() FROM product WHERE sku = 'BC-BOTTLE-001'
AND NOT EXISTS (SELECT 1 FROM inventory i WHERE i.store_id = 'store-001' AND i.product_id = product.id);