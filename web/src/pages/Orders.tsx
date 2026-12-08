import { Check, Clock, Printer, ReceiptText, RotateCcw, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { useToast } from "../components/Toast";
import { money, orders as mockOrders } from "../data/mock";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useOrders } from "../api/useCatalog";
import { toOrder } from "../api/adapt";
import { refundOrder } from "../api/client";
import { getProfile } from "../api/auth";

const statusFilters = [
  { id: "all", label: "全部", count: 12 },
  { id: "pay", label: "待付款", count: 1 },
  { id: "done", label: "已完成", count: 10 },
  { id: "refund", label: "已退款", count: 1 },
];

export function Orders() {
  const navigate = useNavigate();
  const { show } = useToast();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(mockOrders[0].id);
  const orderQuery = useOrders();
  const queryClient = useQueryClient();
  const orderList = orderQuery.data ? orderQuery.data.map(toOrder) : mockOrders;
  const sourceLabel = orderQuery.data ? "API 订单" : orderQuery.isError ? "本地样例 · API 不可用" : "本地样例";
  const canRefund = getProfile()?.role === "MANAGER";

  const handleRefund = async () => {
    if (!selected || !canRefund) return;
    try {
      await refundOrder(selected.id, "门店退款");
      await queryClient.invalidateQueries({ queryKey: ["orders"] });
      await queryClient.invalidateQueries({ queryKey: ["catalog", "inventory"] });
      show(`已退款 ${selected.id}，库存已回补`);
    } catch (exception) {
      show(exception instanceof Error ? exception.message : "退款失败");
    }
  };

  const selected = orderList.find((order) => order.id === selectedId) ?? orderList[0] ?? mockOrders[0];
  const filtered = orderList.filter((order) => {
    const matchesStatus = filter === "all" || order.status === filter;
    const matchesQuery =
      order.id.toLowerCase().includes(query.toLowerCase()) ||
      order.customerName.includes(query) ||
      order.items.some((item) => item.name.includes(query));
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="page">
      <PageHeader
        title="订单"
        subtitle={`接待页开单后的记录、小票与售后入口；不在这里重新做购物车。 · ${sourceLabel}`}
        actions={
          <>
            <button type="button" className="btn" onClick={() => show("扫码查订单将在 M1 接入")}>
              <Search size={13} />
              扫码查订单
            </button>
            <button type="button" className="btn" onClick={() => show("对账单已准备导出")}>
              <ReceiptText size={13} />
              导出对账单
            </button>
          </>
        }
      />

      <div className="orders-toolbar">
        {statusFilters.map((item) => (
          <button key={item.id} type="button" className={`tab${filter === item.id ? " on" : ""}`} onClick={() => setFilter(item.id)}>
            {item.label}
            <span className="tab-count">{item.count}</span>
          </button>
        ))}
        <div style={{ width: 1, height: 20, background: "var(--a-line)", margin: "0 4px" }} />
        <button type="button" className="filter-chip on" onClick={() => show("日期筛选：今天 12/04")}>
          <Clock size={10} />
          今天 · 12/04
        </button>
        <div className="orders-search">
          <Search size={11} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="订单号 / 顾客 / 手机号"
            aria-label="搜索订单"
          />
        </div>
      </div>

      <div className="orders-layout">
        <section className="card orders-table-card">
          <div className="card-head">
            <ReceiptText size={13} />
            <h2>订单记录</h2>
            <span className="head-right">12 单 · 金额 ¥3,482</span>
          </div>
          <div className="orders-table-head">
            <span>订单</span>
            <span>顾客</span>
            <span>商品</span>
            <span>金额</span>
            <span>状态</span>
            <span>时间</span>
          </div>

          {filtered.length ? (
            filtered.map((order) => (
              <button
                key={order.id}
                type="button"
                className={`orders-row${selected.id === order.id ? " on" : ""}`}
                onClick={() => setSelectedId(order.id)}
              >
                <span className="order-no">
                  {order.id}
                  <span>{order.pickup}</span>
                </span>
                <span className="order-cust">
                  <strong>{order.customerName}</strong>
                  <span>{order.customerLevel} · {order.customerId === "chen" ? "138****1234" : "会员"}</span>
                </span>
                <span className="order-prod">
                  <strong>{order.items.map((item) => item.name).join(" + ")}</strong>
                  <span>{order.items.reduce((sum, item) => sum + item.qty, 0)} 件 · {order.payment}</span>
                </span>
                <span className="order-amount">{money(order.total)}</span>
                <span>
                  <span className={`order-status ${order.status}`}>
                    {order.status === "done" ? "已完成" : order.status === "pay" ? "待付款" : "已退款"}
                  </span>
                </span>
                <span className="order-time">{order.timeLabel}</span>
              </button>
            ))
          ) : (
            <div className="empty">
              <ReceiptText />
              没有匹配的订单。
            </div>
          )}

          <div className="orders-foot">
            <span>显示 {filtered.length} / 12 · 按时间倒序</span>
            <div className="pages">
              <button type="button" className="page-btn on">1</button>
              <button type="button" className="page-btn">2</button>
              <button type="button" className="page-btn">›</button>
            </div>
          </div>
        </section>

        <section className="card order-detail">
          <div className="order-detail-head">
            <div className="order-detail-top">
              <span className="order-detail-no">{selected.id}</span>
              <span className={`tag ${selected.status === "done" ? "ok" : selected.status === "pay" ? "warn" : "danger"}`}>
                {selected.status === "done" ? "已完成" : selected.status === "pay" ? "待付款" : "已退款"}
              </span>
              <span className="order-detail-time">
                {selected.timeLabel} · {selected.pickup}
              </span>
            </div>
            <div className="order-detail-cust">
              <span className="avatar" style={{ width: 22, height: 22, fontSize: 9 }}>
                {selected.customerName.slice(0, 1)}
              </span>
              <strong>{selected.customerName}</strong>
              <span>{selected.customerLevel} 金卡 · 朵朵 8 个月</span>
              <button
                type="button"
                style={{ marginLeft: "auto", border: 0, background: "transparent", color: "var(--a-blue-deep)", fontSize: 7 }}
                onClick={() => navigate(`/customers/${selected.customerId}`)}
              >
                查看档案 ›
              </button>
            </div>
          </div>

          <div className="order-detail-body">
            <div className="detail-section">
              <div className="detail-label">ITEMS / {selected.items.reduce((sum, item) => sum + item.qty, 0)} 件</div>
              {selected.items.map((item) => (
                <div className="detail-item" key={item.productId}>
                  <span className={`iv ${item.tone}`} />
                  <div>
                    <strong>{item.name}</strong>
                    <span>
                      {item.spec} · {money(item.price)}
                    </span>
                  </div>
                  <span className="qty">×{item.qty}</span>
                  <span className="amt">{money(item.price * item.qty)}</span>
                </div>
              ))}
              <div className="detail-totals">
                <div className="detail-total-row">
                  商品合计 <strong>{money(selected.subtotal)}</strong>
                </div>
                <div className="detail-total-row discount">
                  门店满减 <strong>-{money(selected.discount)}</strong>
                </div>
                <div className="detail-total-row grand">
                  实付 <strong>{money(selected.total)}</strong>
                </div>
              </div>
            </div>

            <div className="detail-section">
              <div className="detail-label">PAYMENT &amp; FULFILLMENT</div>
              <div className="detail-meta">
                <div className="meta-item">
                  <label>支付方式</label>
                  <strong>{selected.payment}</strong>
                </div>
                <div className="meta-item">
                  <label>取货方式</label>
                  <strong>{selected.pickup}</strong>
                </div>
                <div className="meta-item">
                  <label>收银员</label>
                  <strong>{selected.cashier}</strong>
                </div>
                <div className="meta-item">
                  <label>积分</label>
                  <strong>+{selected.total} · 已入账</strong>
                </div>
              </div>
            </div>

            <div className="detail-section">
              <div className="detail-label">TIMELINE</div>
              <div className="timeline">
                {selected.timeline.map((step) => (
                  <div className={`timeline-step${step.done ? " done" : ""}`} key={step.label}>
                    <strong>{step.time}</strong>
                    {step.label}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="order-detail-foot">
            <button type="button" className="btn" onClick={() => show("小票已发送到打印机")}>
              <Printer size={11} />
              重打小票
            </button>
            <button
              type="button"
              className="btn"
              disabled={!canRefund || selected.status === "refund"}
              title={
                !canRefund
                  ? "只有店长可以退款"
                  : selected.status === "refund"
                    ? "该订单已退款"
                    : "退款后库存自动回补"
              }
              onClick={handleRefund}
            >
              <RotateCcw size={11} />
              {selected.status === "refund" ? "已退款" : canRefund ? "退款" : "退款（仅店长）"}
            </button>
            <button type="button" className="btn primary" onClick={() => show("已创建回访任务：7 天后")}>
              <Check size={11} />
              发起回访
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
