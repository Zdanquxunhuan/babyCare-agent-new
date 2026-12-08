CREATE TABLE customer (
    id VARCHAR(32) PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    phone_masked VARCHAR(32) NOT NULL,
    level VARCHAR(8) NOT NULL,
    baby_name VARCHAR(40) NOT NULL,
    baby_age VARCHAR(24) NOT NULL,
    baby_gender VARCHAR(8) NOT NULL,
    feeding VARCHAR(40) NOT NULL,
    tags TEXT NOT NULL DEFAULT '',
    missing TEXT NOT NULL DEFAULT '',
    budget VARCHAR(40) NOT NULL,
    focus VARCHAR(80) NOT NULL,
    brand_preference VARCHAR(80) NOT NULL,
    last_visit VARCHAR(80) NOT NULL,
    total_spend INTEGER NOT NULL DEFAULT 0,
    points INTEGER NOT NULL DEFAULT 0,
    tone VARCHAR(16) NOT NULL,
    note TEXT NOT NULL DEFAULT ''
);

CREATE TABLE orders (
    id VARCHAR(32) PRIMARY KEY,
    customer_id VARCHAR(32) NOT NULL REFERENCES customer (id),
    customer_name VARCHAR(80) NOT NULL,
    customer_level VARCHAR(8) NOT NULL,
    subtotal NUMERIC(10, 2) NOT NULL,
    discount NUMERIC(10, 2) NOT NULL DEFAULT 0,
    total NUMERIC(10, 2) NOT NULL,
    status VARCHAR(16) NOT NULL,
    payment VARCHAR(32) NOT NULL,
    pickup VARCHAR(32) NOT NULL,
    cashier VARCHAR(32) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    time_label VARCHAR(32) NOT NULL
);

CREATE TABLE order_item (
    id BIGSERIAL PRIMARY KEY,
    order_id VARCHAR(32) NOT NULL REFERENCES orders (id),
    product_id VARCHAR(32) NOT NULL,
    name VARCHAR(160) NOT NULL,
    spec VARCHAR(160) NOT NULL,
    price NUMERIC(10, 2) NOT NULL,
    qty INTEGER NOT NULL,
    tone VARCHAR(16) NOT NULL
);

CREATE INDEX idx_orders_status ON orders (status);
CREATE INDEX idx_orders_customer ON orders (customer_id);
CREATE INDEX idx_order_item_order ON order_item (order_id);

INSERT INTO customer (id, name, phone_masked, level, baby_name, baby_age, baby_gender, feeding, tags, missing, budget, focus, brand_preference, last_visit, total_spend, points, tone, note) VALUES
('chen', '陈女士', '138****1234', 'L2', '朵朵', '8 个月', '女', '混合喂养', '低敏关注,近期红点 / 吐奶,偏好温和配方,礼盒偏好', '过敏诊断,品牌偏好', '280–330 元', '低敏 / 易消化', '温和配方', '12/04 到店 · 接待中', 1286, 1286, 'peach', '对“牛奶蛋白过敏”话题敏感，先问是否就医，再谈换奶。'),
('li', '李先生', '139****8821', 'L1', '乐乐', '2 岁', '男', '普通饮食', '纸尿裤 L,不限品牌,价格敏感', '品牌偏好', '100–160 元', '轻薄 / 不红屁', '不限', '11/28 到店 · 已回访', 428, 428, 'blue', '通常一次买两包，先看库存再推荐。'),
('wang', '王女士', '137****0092', 'L1', '小满', '6 个月', '女', '母乳为主', '辅食咨询,新客,待回访', '辅食进度,过敏风险', '80–150 元', '第一口辅食 / 易冲调', '无', '11/22 到店 · 未成交', 0, 0, 'sage', '新客，先讲添加顺序，不要一次推太多。'),
('zhang', '张女士', '136****7702', 'L3', '安安', '1 岁', '男', '普通饮食', '高价值,进口品牌,礼盒', '', '500+ 元', '有机 / 进口 / 礼盒', '进口有机', '11/18 到店 · 已回访', 3680, 3680, 'blue', '高价值会员，注意礼盒与积分权益。');

INSERT INTO orders (id, customer_id, customer_name, customer_level, subtotal, discount, total, status, payment, pickup, cashier, created_at, time_label) VALUES
('SO-20261204-018', 'chen', '陈女士', 'L2', 356.00, 80.00, 276.00, 'done', '微信支付', '门店自提', '林晓', '2026-12-04 12:01:00+08', '12:04'),
('SO-20261204-017', 'li', '李先生', 'L1', 258.00, 0.00, 258.00, 'pay', '待付款', '门店自提', '林晓', '2026-12-04 11:42:00+08', '11:42'),
('SO-20261204-016', 'wang', '王女士', 'L1', 96.00, 0.00, 96.00, 'done', '支付宝', '门店自提', '林晓', '2026-12-04 11:20:00+08', '11:20'),
('SO-20261204-015', 'zhang', '张女士', 'L3', 736.00, 0.00, 736.00, 'done', '微信支付', '门店自提', '林晓', '2026-12-04 10:58:00+08', '10:58'),
('SO-20261203-042', 'li', '周先生', 'L1', 298.00, 0.00, 298.00, 'refund', '已退款', '同城配送', '林晓', '2026-12-03 18:20:00+08', '昨天 18:20'),
('SO-20261203-041', 'chen', '陈女士', 'L2', 268.00, 0.00, 268.00, 'done', '微信支付', '门店自提', '林晓', '2026-12-03 17:55:00+08', '昨天 17:55');

INSERT INTO order_item (order_id, product_id, name, spec, price, qty, tone) VALUES
('SO-20261204-018', 'p1', '适度水解乳清蛋白 3 段', '800g', 328.00, 1, 'milk'),
('SO-20261204-018', 'p5', '婴儿手口湿巾 80 抽', '80 抽', 28.00, 1, 'wipe'),
('SO-20261204-017', 'p4', '轻薄透气纸尿裤 L 码', 'L · 44 片', 129.00, 2, 'diaper'),
('SO-20261204-016', 'p7', '有机高铁米粉 6m+', '225g', 68.00, 1, 'food'),
('SO-20261204-016', 'p5', '婴儿手口湿巾 80 抽', '80 抽', 28.00, 1, 'wipe'),
('SO-20261204-015', 'p2', '有机 A2 β-酪蛋白 3 段', '800g', 368.00, 2, 'milk'),
('SO-20261203-042', 'p3', '羊乳基配方奶粉 3 段', '700g', 298.00, 1, 'milk'),
('SO-20261203-041', 'p6', '有机棉轻柔襁褓毯', '100% 有机棉', 268.00, 1, 'blanket');
