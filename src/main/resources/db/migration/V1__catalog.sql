CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE product (
    id BIGSERIAL PRIMARY KEY,
    sku VARCHAR(64) NOT NULL UNIQUE,
    name VARCHAR(160) NOT NULL,
    spec VARCHAR(160) NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    category VARCHAR(48) NOT NULL,
    brand VARCHAR(64) NOT NULL,
    stage VARCHAR(32) NOT NULL,
    tags TEXT NOT NULL DEFAULT '',
    status VARCHAR(24) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE inventory (
    id BIGSERIAL PRIMARY KEY,
    store_id VARCHAR(64) NOT NULL,
    product_id BIGINT NOT NULL REFERENCES product (id),
    available INTEGER NOT NULL DEFAULT 0,
    locked INTEGER NOT NULL DEFAULT 0,
    in_transit INTEGER NOT NULL DEFAULT 0,
    as_of TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT uq_inventory_store_product UNIQUE (store_id, product_id)
);

CREATE INDEX idx_product_category ON product (category);
CREATE INDEX idx_inventory_store ON inventory (store_id);

INSERT INTO product (sku, name, spec, price, category, brand, stage, tags) VALUES
('BC-MILK-001', '适度水解乳清蛋白 3 段', '800g · 低敏设计 · 无蔗糖', 328.00, '奶粉', 'BabyCare', '3 段', '低敏,推荐,本店 6'),
('BC-MILK-002', '有机 A2 β-酪蛋白 3 段', '800g · 有机奶源 · 消化友好', 368.00, '奶粉', 'BabyCare', '3 段', '有机,本店 3'),
('BC-MILK-003', '羊乳基配方奶粉 3 段', '700g · 小分子脂肪 · 同城可调', 298.00, '奶粉', 'BabyCare', '3 段', '调货,本店 0'),
('BC-DIAPER-001', '轻薄透气纸尿裤 L 码', 'L · 44 片 · 不限品牌', 129.00, '纸尿裤', 'BabyCare', 'L', '热销,本店 24'),
('BC-WIPE-001', '婴儿手口湿巾 80 抽', '80 抽 · 无香 · 凑单常选', 28.00, '湿巾', 'BabyCare', '通用', '凑单,本店 36'),
('BC-BLANKET-001', '有机棉轻柔襁褓毯', '100% 有机棉 · 低敏染色', 268.00, '襁褓毯', 'BabyCare', '0–18 月', '礼盒,本店 3'),
('BC-FOOD-001', '有机高铁米粉 6m+', '225g · 单一谷物 · 易冲调', 68.00, '辅食', 'BabyCare', '6m+', '辅食,本店 18'),
('BC-BOTTLE-001', '宽口径玻璃奶瓶 240ml', '240ml · 自然实感 · 防胀气', 159.00, '奶瓶', 'BabyCare', '0–12 月', '新品,本店 9');

INSERT INTO inventory (store_id, product_id, available, locked, in_transit, as_of)
SELECT 'store-001', id, 6, 0, 0, now() FROM product WHERE sku = 'BC-MILK-001';

INSERT INTO inventory (store_id, product_id, available, locked, in_transit, as_of)
SELECT 'store-001', id, 3, 0, 0, now() FROM product WHERE sku = 'BC-MILK-002';

INSERT INTO inventory (store_id, product_id, available, locked, in_transit, as_of)
SELECT 'store-001', id, 0, 0, 2, now() FROM product WHERE sku = 'BC-MILK-003';
