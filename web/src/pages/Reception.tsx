import {
  ArrowRight,
  Check,
  ChevronRight,
  Lock,
  MessageSquareText,
  Search,
  Send,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { ProductCard } from "../components/ProductCard";
import { CheckoutModal } from "../components/CheckoutModal";
import { useToast } from "../components/Toast";
import {
  getCustomer,
  initialMessages,
  initialSteps,
  money,
  products as mockProducts,
  recommendationIds,
} from "../data/mock";
import type { ChatMessage, OrderItem, Product } from "../types";
import { useMemo, useState, useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { usePlanStore } from "../store/plan";
import { useCatalogProducts, useStoreInventory } from "../api/useCatalog";
import { toProduct } from "../api/adapt";
import { checkoutSession, createSession, getSessionSnapshot, saveSessionPlan, sendSessionMessage, subscribeSession } from "../api/session";
import type { SessionEvent, SessionSnapshot } from "../api/session";

export function Reception() {
  const { customerId } = useParams();
  const customer = getCustomer(customerId);
  const navigate = useNavigate();
  const { show } = useToast();
  const selected = usePlanStore((state) => state.ids);
  const toggle = usePlanStore((state) => state.toggle);
  const remove = usePlanStore((state) => state.remove);
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [steps, setSteps] = useState(initialSteps);
  const [input, setInput] = useState("");
  const queryClient = useQueryClient();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [sessionPhase, setSessionPhase] = useState("collect_need");
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [recommendedNames, setRecommendedNames] = useState<string[]>([]);
  const [liveNeeds, setLiveNeeds] = useState<{ age?: string; budget?: number; focus?: string; missing?: string[] } | null>(null);
  const lastSeq = useRef(0);
  const applySnapshotRef = useRef<((snapshot: SessionSnapshot) => void) | null>(null);
  const productQuery = useCatalogProducts();
  const inventoryQuery = useStoreInventory();

  useEffect(() => {
    let disposed = false;
    let unsubscribe: (() => void) | undefined;
    lastSeq.current = 0;
    setSessionError(null);

    const applyEvent = (event: SessionEvent) => {
      if (event.seq <= lastSeq.current) return;
      lastSeq.current = event.seq;
      const payload = (event.payload ?? {}) as Record<string, unknown>;

      if (event.type === "session.context") {
        const name = String(payload.name ?? customer.name);
        const babyName = String(payload.babyName ?? customer.baby.name);
        const babyAge = String(payload.babyAge ?? customer.baby.age);
        const focus = String(payload.focus ?? customer.focus);
        setMessages([
          {
            id: `context-${event.seq}`,
            role: "ai",
            content: `已接入 ${name} 的档案：${babyName} ${babyAge}，关注${focus}。接下来先确认待确认项，再给 3 款候选。`,
            meta: "session.context · 已读会员档案",
          },
        ]);
      } else if (event.type === "message.user") {
        setMessages((current) => [
          ...current,
          { id: `user-${event.seq}`, role: "user", content: String(payload.content ?? "") },
        ]);
      } else if (event.type === "message.delta") {
        setMessages((current) => [
          ...current,
          {
            id: `ai-${event.seq}`,
            role: "ai",
            content: String(payload.content ?? ""),
            meta: "SSE · mock conductor",
          },
        ]);
      } else if (event.type === "run.step") {
        setSteps((current) => [
          ...current,
          {
            id: `step-${event.seq}`,
            label: String(payload.label ?? "步骤"),
            tool: String(payload.tool ?? ""),
            status: (payload.status as "done" | "running" | "queued" | "failed") ?? "done",
            duration: String(payload.duration ?? ""),
          },
        ]);
      } else if (event.type === "need.updated") {
        setLiveNeeds({
          age: String(payload.age ?? ""),
          budget: typeof payload.budget === "number" ? payload.budget : undefined,
          focus: String(payload.focus ?? ""),
          missing: Array.isArray(payload.missing) ? payload.missing.map(String) : undefined,
        });
      } else if (event.type === "recommendation.ready") {
        const candidates = Array.isArray(payload.candidates) ? payload.candidates : [];
        setRecommendedNames(
          candidates
            .map((candidate) => (typeof candidate === "object" && candidate ? String((candidate as Record<string, unknown>).name ?? "") : ""))
            .filter(Boolean),
        );
        setSessionPhase("recommended");
      } else if (event.type === "error" || event.type === "guardrail.block") {
        setSessionError(String(payload.message ?? "AI 暂时不可用"));
      }
    };

    const applySnapshot = (snapshot: SessionSnapshot) => {
      setSessionPhase(snapshot.phase);
      snapshot.events.forEach(applyEvent);
    };
    applySnapshotRef.current = applySnapshot;

    createSession(customer.id)
      .then((snapshot) => {
        if (disposed) return;
        setSessionId(snapshot.id);
        applySnapshot(snapshot);
        unsubscribe = subscribeSession(
          snapshot.id,
          (event) => {
            setSessionError(null);
            applyEvent(event);
          },
          () => setSessionError("SSE 重连中"),
        );
      })
      .catch(() => {
        if (!disposed) setSessionError("会话 API 未连接，使用本地模拟");
      });

    return () => {
      disposed = true;
      applySnapshotRef.current = null;
      unsubscribe?.();
    };
  }, [customer.id, customer.baby.age, customer.baby.name, customer.focus, customer.name]);

  const catalogProducts = useMemo(() => {
    if (!productQuery.data) return mockProducts;
    const inventoryBySku = new Map(inventoryQuery.data?.map((row) => [row.sku, row]));
    return productQuery.data.map((product) => toProduct(product, inventoryBySku.get(product.sku)));
  }, [productQuery.data, inventoryQuery.data]);

  const selectedProducts = selected
    .map((id) => catalogProducts.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const fallbackRecommended = recommendationIds
    .map((id) => catalogProducts.find((p) => p.id === id))
    .filter((p): p is Product => Boolean(p));

  const recommendedProducts = recommendedNames.length
    ? catalogProducts.filter((product) => recommendedNames.includes(product.name))
    : fallbackRecommended;

  const compareProducts = recommendedProducts.length ? recommendedProducts : fallbackRecommended;

  const subtotal = selectedProducts.reduce((sum, p) => sum + p.price, 0);
  const discount = subtotal >= 599 ? 80 : 0;
  const total = subtotal - discount;

  const checkoutItems: OrderItem[] = selectedProducts.map((p) => ({
    productId: p.id,
    name: p.name,
    spec: p.spec,
    price: p.price,
    qty: 1,
    tone: p.tone,
    stock: p.stock,
  }));

  const sessionStatusLabel = sessionError
    ? "SSE 重连 / 本地兜底"
    : sessionPhase === "recommended"
      ? "会话已推荐"
      : sessionId
        ? "会话进行中"
        : "会话连接中";

  const toggleProduct = (product: Product) => {
    if (product.stockStatus === "out") {
      show(`${product.name} 本店无货，可调货或查看替代`);
      return;
    }
    if (selected.includes(product.id)) {
      remove(product.id);
      show(`已从方案移除：${product.name}`);
    } else {
      toggle(product.id);
      show(`已加入方案：${product.name}`);
    }
  };

  const sendMessage = () => {
    const text = input.trim();
    if (!text || sending) return;
    if (!sessionId) {
      show("会话 API 未连接，暂时不能发送");
      return;
    }
    setSending(true);
    sendSessionMessage(sessionId, text)
      .then(async () => {
        const snapshot = await getSessionSnapshot(sessionId);
        applySnapshotRef.current?.(snapshot);
        setInput("");
        setSessionError(null);
      })
      .catch(() => show("消息发送失败，请重试"))
      .finally(() => setSending(false));
  };

  return (
    <div className="page">
      <PageHeader
        title="接待工作台"
        subtitle={`${customer.name} · ${customer.baby.name} ${customer.baby.age} · 需求已结构化 · 待确认 ${customer.missing.length} 项 · ${sessionStatusLabel}`}
        actions={
          <>
            <button type="button" className="btn" onClick={() => navigate("/customers/chen")}>
              <Users size={13} />
              切换顾客
            </button>
            <button type="button" className="btn" onClick={() => show("接待已结束，摘要已保存到顾客档案")}>
              结束接待
            </button>
            <button type="button" className="btn btn-primary" onClick={() => show("已按需求重算：3 款候选，置信度 86%")}>
              <Sparkles size={13} />
              生成推荐方案
            </button>
          </>
        }
      />

      <div className="reception-page">
        <div className="workspace">
          <div className="reception-context">
            <div className={`context-avatar ${customer.tone}`}>{customer.name.slice(0, 1)}</div>
            <div className="context-main">
              <strong>
                {customer.name} · {customer.baby.name} {customer.baby.age} · {customer.baby.feeding}
              </strong>
              <span>
                {customer.phone} · 到店 2 次 · 上次购买 A2 3 段 · 关注 {customer.focus}
              </span>
            </div>
            <div className="context-tags">
              <span className="tag warn">低敏关注</span>
              <span className="tag">红点 / 吐奶</span>
              <span className="tag blue">待确认 2 项</span>
            </div>
          </div>

          <div className="workspace-toolbar">
            <span className="label">需求卡</span>
            <button type="button" className="filter-chip on">
              月龄 <strong>8 个月</strong>
            </button>
            <button type="button" className="filter-chip on">
              预算 <strong>¥300</strong>
            </button>
            <button type="button" className="filter-chip">
              关注 <strong>低敏</strong>
            </button>
            <button type="button" className="filter-chip" onClick={() => show("编辑需求：可在右侧 AI 副驾补充")}>
              编辑需求
            </button>
          </div>

          <section className="card">
            <div className="card-head">
              <Users size={13} />
              <h2>顾客需求</h2>
              <span className="head-right">已识别 5 项 · 待确认 2 项</span>
            </div>
            <div className="need-panel">
              <div className="field">
                <label>宝宝月龄</label>
                <strong>{liveNeeds?.age ?? "8 个月 · 女"}</strong>
              </div>
              <div className="field">
                <label>喂养方式</label>
                <strong>混合喂养</strong>
              </div>
              <div className="field">
                <label>关注重点</label>
                <strong>{liveNeeds?.focus ?? "低敏 / 易消化"}</strong>
              </div>
              <div className="field">
                <label>预算区间</label>
                <strong>{liveNeeds?.budget ? `¥${liveNeeds.budget}` : "280–330 元"}</strong>
              </div>
              <div className="field missing">
                <label>待确认 · 过敏诊断</label>
                <strong>{liveNeeds?.missing?.[0] ?? "是否已就医？"}</strong>
              </div>
              <div className="field missing">
                <label>待确认 · 品牌偏好</label>
                <strong>{liveNeeds?.missing?.[1] ?? "愿意尝试温和配方"}</strong>
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <Sparkles size={13} />
              <h2>推荐候选</h2>
              <span className="head-right">
                3 款 · 置信度 <strong>86%</strong> · 2 个缺口
              </span>
            </div>
            <div className="product-grid" style={{ padding: 12 }}>
              {compareProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  selected={selected.includes(product.id)}
                  onAdd={toggleProduct}
                  onView={(p) => show(`查看商品详情：${p.name}`)}
                />
              ))}
            </div>
          </section>

          <section className="card compare-card">
            <div className="card-head">
              <Search size={13} />
              <h2>对比</h2>
              <span className="head-right">只放 4 个差异维度 · 首选列标蓝</span>
            </div>
            <div className="compare-scroll">
              <table className="compare-table">
                <thead>
                  <tr>
                    <th>维度</th>
                    {compareProducts.map((p, index) => (
                      <th key={p.id} className={index === 0 ? "best" : ""}>
                        {p.name}
                        {index === 0 ? <span className="tag blue">首选</span> : null}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>配方方向</td>
                    <td className="best">适度水解</td>
                    <td>A2 β-酪蛋白</td>
                    <td>羊乳基</td>
                  </tr>
                  <tr>
                    <td>适用月龄</td>
                    <td className="best">6–12 月</td>
                    <td>6–12 月</td>
                    <td>6–12 月</td>
                  </tr>
                  <tr>
                    <td>价格</td>
                    <td className="best">¥328</td>
                    <td>¥368</td>
                    <td>¥298</td>
                  </tr>
                  <tr>
                    <td>本店库存</td>
                    <td className="best">6 罐 · 可售</td>
                    <td>3 罐 · 偏低</td>
                    <td>0 罐 · 无货</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="card plan-card">
            <div className="card-head">
              <Check size={13} />
              <h2>当前方案</h2>
              <span className="head-right">{selectedProducts.length} 件 · 可保存草稿</span>
            </div>
            <div className="plan-body">
              {selectedProducts.length === 0 ? (
                <div className="empty">还没有加入商品。从推荐卡选择，或在资源库加入。</div>
              ) : (
                selectedProducts.map((product) => (
                  <div className="plan-row" key={product.id}>
                    <strong>{product.name}</strong>
                    <span className="num">×1</span>
                    <span className="num">{money(product.price)}</span>
                    <button
                      type="button"
                      className="tag"
                      style={{ border: 0, cursor: "pointer", justifySelf: "end" }}
                      onClick={() => {
                        remove(product.id);
                        show(`已从方案移除：${product.name}`);
                      }}
                    >
                      移除
                    </button>
                  </div>
                ))
              )}
            </div>
            <div className="plan-foot">
              <div className="plan-totals">
                <span>
                  商品 <strong>{money(subtotal)}</strong>
                </span>
                <span>
                  促销 <strong style={{ color: "var(--a-success)" }}>-{money(discount)}</strong>
                </span>
                <span className="total">
                  应付 <strong>{money(total)}</strong>
                </span>
              </div>
              <div className="plan-actions">
                <button type="button" className="btn btn-sm" onClick={() => show("方案草稿已保存")}>
                  保存方案
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setCheckoutOpen(true)}
                  disabled={selectedProducts.length === 0}
                >
                  去开单
                  <ArrowRight size={11} />
                </button>
              </div>
            </div>
          </section>
        </div>

        <aside className="ai-dock" aria-label="AI 副驾">
          <div className="ai-head">
            <div className="ai-orb">
              <Sparkles />
            </div>
            <div>
              <strong>AI 副驾</strong>
              <span>正在接待 {customer.name}</span>
            </div>
            <div className="ai-mode">
              <i />
              {sessionPhase === "recommended" ? "已推荐" : sessionId ? "会话中" : "连接中"}
            </div>
          </div>

          <div className="ai-body">
            {messages.map((message) => (
              <div className={`ai-message ${message.role}`} key={message.id}>
                <div className="ai-bubble">{message.content}</div>
                {message.meta ? <div className="ai-meta">{message.meta}</div> : null}
              </div>
            ))}

            <div className="ai-run">
              <div className="ai-run-head">
                <Sparkles />
                Agent Run
                <span className="run-time">{steps.length} steps · SSE</span>
              </div>
              {steps.map((step) => (
                <div className="ai-step" key={step.id}>
                  <span className="step-dot" />
                  {step.label}
                  <span className="step-tool">{step.tool}</span>
                  <span className="step-time">{step.duration}</span>
                </div>
              ))}
            </div>

            <div className="ai-message system">
              <div className="ai-bubble">AI 只建议；加入方案、锁库存、开单都要你确认。</div>
            </div>
          </div>

          <div className="ai-composer">
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="问 AI：她上次为什么买 A2？这次怎么对比？"
              aria-label="给 AI 副驾发消息"
            />
            <div className="composer-actions">
              <button type="button" className="tag" style={{ border: 0 }} onClick={() => show("已插入商品对比")}>
                <Search size={9} /> 对比
              </button>
              <button type="button" className="tag" style={{ border: 0 }} onClick={() => show("已生成低敏话术")}>
                <MessageSquareText size={9} /> 话术
              </button>
              <span className="hint">Enter 发送</span>
              <button type="button" className="send" onClick={sendMessage} disabled={!input.trim() || sending} aria-label="发送">
                {sending ? <span className="spin">◌</span> : <Send />}
              </button>
            </div>
          </div>
        </aside>
      </div>

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        customerName={customer.name}
        customerMeta={`${customer.baby.name} ${customer.baby.age} · ${customer.phone}`}
        items={checkoutItems}
        onConfirmed={async (amount) => {
          if (!sessionId) {
            show("会话未连接，无法开单");
            return;
          }
          const skus = selectedProducts.map((product) => product.sku).filter((sku): sku is string => Boolean(sku));
          try {
            await saveSessionPlan(sessionId, skus);
            const order = await checkoutSession(sessionId, "微信支付");
            show(`已生成订单 ${order.id}，实付 ${money(order.total)}，库存已扣减`);
            const snapshot = await getSessionSnapshot(sessionId);
            setSessionPhase(snapshot.phase);
            await queryClient.invalidateQueries({ queryKey: ["orders"] });
            await queryClient.invalidateQueries({ queryKey: ["catalog", "inventory"] });
          } catch {
            show(`开单失败，请重试（原金额 ${money(amount)}）`);
          }
        }}
      />
    </div>
  );
}
