import {
  BookOpen,
  Boxes,
  Filter,
  Layers3,
  Package,
  Search,
  Sparkles,
  Tag,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { ProductCard } from "../components/ProductCard";
import { useToast } from "../components/Toast";
import { inventoryAlerts, money, products as mockProducts, promos } from "../data/mock";
import { useMemo, useState } from "react";
import { usePlanStore } from "../store/plan";
import { useCatalogProducts, useStoreInventory } from "../api/useCatalog";
import { toProduct } from "../api/adapt";

const tabs = [
  { id: "products", label: "商品", count: 128, icon: Package },
  { id: "inventory", label: "库存", count: 24, icon: Layers3 },
  { id: "promo", label: "促销", count: 6, icon: Tag },
  { id: "knowledge", label: "知识", count: 42, icon: BookOpen },
];

const categories = ["全部", "奶粉", "纸尿裤", "湿巾", "辅食", "奶瓶"];

export function Library() {
  const navigate = useNavigate();
  const { show } = useToast();
  const [tab, setTab] = useState("products");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("全部");
  const planIds = usePlanStore((state) => state.ids);
  const togglePlan = usePlanStore((state) => state.toggle);
  const productQuery = useCatalogProducts();
  const inventoryQuery = useStoreInventory();

  const catalogProducts = useMemo(() => {
    if (!productQuery.data) return mockProducts;
    const inventoryBySku = new Map(inventoryQuery.data?.map((row) => [row.sku, row]));
    return productQuery.data.map((product) => toProduct(product, inventoryBySku.get(product.sku)));
  }, [productQuery.data, inventoryQuery.data]);

  const sourceLabel = productQuery.data
    ? "API 实时商品库"
    : productQuery.isError
      ? "本地样例 · API 不可用"
      : "本地样例 · 正在读取 API";

  const visibleProducts = catalogProducts.filter((product) => {
    const matchesQuery = product.name.includes(query) || product.brand.includes(query) || product.spec.includes(query);
    const matchesCategory = category === "全部" || product.category === category;
    return matchesQuery && matchesCategory;
  });

  return (
    <div className="page">
      <PageHeader
        title="资源库"
        subtitle={`商品、库存、促销、知识一个入口 · 不升四个一级菜单 · ${sourceLabel}`}
        actions={
          <>
            <button type="button" className="btn" onClick={() => show("已选择 8 个商品，库存查询已加入队列")}>
              <Boxes size={13} />
              批量查库存
            </button>
            <button type="button" className="btn btn-ai" onClick={() => show("AI 找货：请描述宝宝月龄、预算与关注点")}>
              <Sparkles size={13} />
              AI 帮我找
            </button>
          </>
        }
      />

      <div className="tabs">
        {tabs.map(({ id, label, count, icon: Icon }) => (
          <button key={id} type="button" className={`tab${tab === id ? " on" : ""}`} onClick={() => setTab(id)}>
            <Icon />
            {label}
            <span className="tab-count">{count}</span>
          </button>
        ))}
        <div className="tab-right">数据 12:04 同步 · 商品库 v3</div>
      </div>

      {tab === "products" ? (
        <>
          <div className="library-toolbar">
            <div className="library-search">
              <Search />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="搜索商品 / 条码 / 品类 / 政策"
                aria-label="搜索商品"
              />
              <span style={{ fontSize: 7, border: "1px solid var(--a-line)", borderRadius: 3, padding: "2px 4px" }}>⌘K</span>
            </div>
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                className={`filter-chip${category === item ? " on" : ""}`}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
            <button type="button" className="filter-chip" onClick={() => show("更多筛选：段位、库存、品牌")}>
              <Filter size={10} />
              更多
            </button>
            <span style={{ marginLeft: "auto", fontSize: 7.5, color: "var(--a-ink-3)" }}>
              显示 <strong style={{ color: "var(--a-ink)" }}>{visibleProducts.length}</strong> / 128 个商品
            </span>
          </div>

          <div className="library-layout">
            <div className="library-left">
              {visibleProducts.length === 0 ? (
                <div className="card empty">
                  <Package />
                  没有匹配的商品，试试清空筛选。
                </div>
              ) : (
                <div className="library-grid">
                  {visibleProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      compact
                      selected={planIds.includes(product.id)}
                      onAdd={(p) => {
                        if (p.stockStatus === "out") {
                          show(`${p.name} 本店无货，可调货或查看替代`);
                          return;
                        }
                        togglePlan(p.id);
                        show(planIds.includes(p.id) ? `已从当前方案移除：${p.name}` : `已加入当前方案：${p.name}`);
                      }}
                      onView={(p) => show(`查看商品详情：${p.name}`)}
                    />
                  ))}
                </div>
              )}
              <div className="library-pagination">
                <button type="button" className="page-btn on">1</button>
                <button type="button" className="page-btn">2</button>
                <button type="button" className="page-btn">3</button>
                <button type="button" className="page-btn">4</button>
                <button type="button" className="page-btn">›</button>
                <span className="meta">当前筛选 {visibleProducts.length} 个 · 共 128 个 · 每页 8 个</span>
              </div>
            </div>

            <aside className="library-side">
              <section className="card library-panel">
                <div className="card-head">
                  <Layers3 size={13} />
                  <h2>库存预警</h2>
                  <span className="head-right">24 条</span>
                </div>
                <div className="rows">
                  {inventoryAlerts.map((item) => (
                    <div className="lib-row" key={item.id}>
                      <span className={`status-dot ${item.tone}`} />
                      <strong>{item.name}</strong>
                      <span className="right">
                        {item.stock} · {item.state}
                      </span>
                    </div>
                  ))}
                </div>
                <button type="button" className="foot" style={{ border: 0, background: "transparent", textAlign: "left", width: "100%" }} onClick={() => setTab("inventory")}>
                  去库存 Tab 查看全部 ›
                </button>
              </section>

              <section className="card library-panel">
                <div className="card-head">
                  <Tag size={13} />
                  <h2>促销动态</h2>
                  <span className="head-right">6 个</span>
                </div>
                <div className="rows">
                  {promos.map((promo) => (
                    <div className="lib-row" key={promo.id}>
                      <strong>{promo.title}</strong>
                      <span className="right">{promo.tag}</span>
                    </div>
                  ))}
                </div>
                <button type="button" className="foot" style={{ border: 0, background: "transparent", textAlign: "left", width: "100%" }} onClick={() => setTab("promo")}>
                  去促销 Tab 查看规则 ›
                </button>
              </section>

              <section className="card library-panel">
                <div className="card-head">
                  <BookOpen size={13} />
                  <h2>知识更新</h2>
                  <span className="head-right">42 条</span>
                </div>
                <div className="rows">
                  <div className="lib-row">
                    <strong>换季红点护理</strong>
                    <span className="right">指南</span>
                  </div>
                  <div className="lib-row">
                    <strong>8 个月辅食添加</strong>
                    <span className="right">门店手册</span>
                  </div>
                </div>
                <button type="button" className="foot" style={{ border: 0, background: "transparent", textAlign: "left", width: "100%" }} onClick={() => setTab("knowledge")}>
                  去知识 Tab 查看全部 ›
                </button>
              </section>
            </aside>
          </div>
        </>
      ) : null}

      {tab === "inventory" ? (
        <section className="card" style={{ overflow: "hidden" }}>
          <div className="card-head">
            <Layers3 size={13} />
            <h2>库存台账</h2>
            <span className="head-right">12:04 同步 · 仅本店</span>
          </div>
          {mockProducts.map((product) => (
            <div className="orders-row" key={product.id} style={{ gridTemplateColumns: "minmax(0, 1fr) 90px 91px 120px 90px" }}>
              <div className="order-prod">
                <strong>{product.name}</strong>
                <span>{product.spec}</span>
              </div>
              <span className="order-amount">{product.stock}</span>
              <span className={`tag ${product.stockStatus === "ok" ? "ok" : product.stockStatus === "low" ? "warn" : "danger"}`}>
                {product.stockStatus === "ok" ? "可售" : product.stockStatus === "low" ? "偏低" : "无货"}
              </span>
              <span style={{ fontSize: 7, color: "var(--a-ink-3)" }}>安全库存 30%</span>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  navigate("/reception/chen");
                }}
              >
                去接待
              </button>
            </div>
          ))}
        </section>
      ) : null}

      {tab === "promo" ? (
        <section className="card" style={{ overflow: "hidden" }}>
          <div className="card-head">
            <Tag size={13} />
            <h2>促销政策</h2>
            <span className="head-right">条件写清 · 自动取最优</span>
          </div>
          {promos.map((promo) => (
            <div className="promo-row" key={promo.id} style={{ margin: 12 }}>
              <span className="promo-off">{promo.off}</span>
              <span className="promo-text">
                <strong>{promo.title}</strong>
                {promo.detail}
              </span>
              <span className="tag warn">{promo.tag}</span>
            </div>
          ))}
        </section>
      ) : null}

      {tab === "knowledge" ? (
        <section className="card" style={{ overflow: "hidden" }}>
          <div className="card-head">
            <BookOpen size={13} />
            <h2>知识库</h2>
            <span className="head-right">42 条 · 有来源才展示</span>
          </div>
          <div className="rows" style={{ padding: 14, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {["换季红点护理：先确认过敏风险", "8 个月辅食添加：第一口怎么加", "混合喂养的转奶节奏", "纸尿裤尺码与红屁护理"].map((title, index) => (
              <div className="card" key={title} style={{ padding: 10 }}>
                <div style={{ fontSize: 9, fontWeight: 600 }}>{title}</div>
                <div style={{ marginTop: 5, fontSize: 7, color: "var(--a-ink-3)" }}>
                  {index % 2 === 0 ? "《中国婴幼儿喂养指南（2024）》" : "门店营养手册"} · 可引用
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
