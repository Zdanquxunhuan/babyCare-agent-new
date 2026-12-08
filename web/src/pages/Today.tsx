import {
  ArrowRight,
  BookOpen,
  Boxes,
  CalendarClock,
  ChevronRight,
  Clock,
  CreditCard,
  Layers3,
  Package,
  Play,
  Scale,
  Sparkles,
  Tag,
  Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { useToast } from "../components/Toast";
import { aiBrief, customers, getCustomer, inventoryAlerts, promos, queue } from "../data/mock";
import type { QueueEntry } from "../types";

const briefIcon = (tone: string) => (tone === "warn" ? "!" : tone === "blue" ? "%" : "▤");

function statusLabel(status: QueueEntry["status"]) {
  if (status === "serving") return "接待中";
  if (status === "booked") return "预约";
  if (status === "waiting") return "等待中";
  return "未到店";
}

export function Today() {
  const navigate = useNavigate();
  const { show } = useToast();

  return (
    <div className="page">
      <PageHeader
        title="今日"
        subtitle="今天有 3 位顾客在队列中 · 2 个库存提醒 · 1 条促销变更"
        actions={
          <>
            <button type="button" className="btn" onClick={() => show("交接班摘要：3 位待接待、2 个待回访")}>
              <Clock size={13} />
              查看交接班
            </button>
            <button type="button" className="btn btn-primary" onClick={() => navigate("/reception/chen")}>
              <Play size={13} />
              开始接待下一位
            </button>
          </>
        }
      />

      <div className="today-grid">
        <div className="today-left">
          <section className="card queue-card">
            <div className="card-head">
              <Users size={13} />
              <h2>今日接待队列</h2>
              <span className="head-right">
                <strong>3</strong> 位待接待 · 1 位进行中
              </span>
            </div>
            <div className="queue-list">
              {queue.map((entry, index) => {
                const customer = getCustomer(entry.customerId);
                const serving = entry.status === "serving";
                return (
                  <div
                    key={entry.customerId}
                    className={`queue-row${serving ? " serving" : ""}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => navigate(`/reception/${customer.id}`)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") navigate(`/reception/${customer.id}`);
                    }}
                  >
                    <div className={`q-avatar ${customer.tone}`}>{customer.name.slice(0, 1)}</div>
                    <div className="q-main">
                      <div className="q-name">
                        {customer.name}
                        <span className={`tag ${customer.level === "L3" ? "warn" : "blue"}`}>
                          {customer.level} {customer.level === "L2" ? "金卡" : customer.level === "L3" ? "黑卡" : "会员"}
                        </span>
                      </div>
                      <div className="q-meta">
                        {customer.baby.name} · {customer.baby.age} · {customer.baby.feeding} · {customer.lastVisit}
                      </div>
                      <div className="q-tags">
                        {customer.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className={`tag${tag.includes("低敏") || tag.includes("待回访") ? " warn" : ""}`}>
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="q-need">
                      <strong>需求：</strong>
                      {customer.focus}
                      <br />
                      预算 {customer.budget}
                    </div>
                    <div className="q-time">
                      <strong>{entry.time}</strong>
                      <span>{statusLabel(entry.status)} · {index === 0 ? "12:06" : entry.note.split(" · ")[1]}</span>
                    </div>
                    <div className="q-action">
                      <button
                        type="button"
                        className={`q-btn${serving ? " primary" : ""}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          navigate(`/reception/${customer.id}`);
                        }}
                      >
                        {serving ? "继续接待" : entry.status === "booked" ? "提前接待" : "查看档案"}
                        <ArrowRight size={10} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <Sparkles size={13} />
              <h2>AI 今日简报</h2>
              <span className="head-right">已读 3 条 · 08:55 生成</span>
            </div>
            <div className="brief-list">
              {aiBrief.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="brief-row"
                  style={{ border: 0, background: "transparent", textAlign: "left", width: "100%" }}
                  onClick={() => navigate(item.to)}
                >
                  <span className={`brief-icon ${item.tone}`}>{briefIcon(item.tone)}</span>
                  <span>
                    <strong>{item.title}</strong>
                    <span>{item.detail}</span>
                  </span>
                  <ChevronRight size={11} />
                </button>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <Layers3 size={13} />
              <h2>常用入口</h2>
              <span className="head-right">不堆菜单</span>
            </div>
            <div className="quick-grid">
              <button type="button" className="quick-item" onClick={() => navigate("/library")}>
                <Boxes size={11} /> 查库存
              </button>
              <button type="button" className="quick-item" onClick={() => navigate("/library")}>
                <Scale size={11} /> 商品对比
              </button>
              <button type="button" className="quick-item" onClick={() => navigate("/library")}>
                <Tag size={11} /> 促销政策
              </button>
              <button type="button" className="quick-item" onClick={() => navigate("/customers/chen")}>
                <BookOpen size={11} /> 育儿知识
              </button>
              <button type="button" className="quick-item" onClick={() => navigate("/reception/chen")}>
                <CreditCard size={11} /> 开单
              </button>
              <button type="button" className="quick-item" onClick={() => navigate("/customers/chen")}>
                <Users size={11} /> 顾客档案
              </button>
            </div>
          </section>
        </div>

        <div className="today-right">
          <div className="stats-grid">
            <div className="stat">
              <label>今日接待</label>
              <strong>3</strong>
              <span>完成 2 · 进行中 1</span>
            </div>
            <div className="stat">
              <label>已成交</label>
              <strong>2</strong>
              <span>转化 67%</span>
            </div>
            <div className="stat">
              <label>客单价</label>
              <strong>428</strong>
              <span>本周均值 396</span>
            </div>
          </div>

          <section className="card side-card">
            <div className="card-head">
              <Package size={13} />
              <h2>库存提醒</h2>
              <span className="head-right">
                <strong>12:04</strong> 同步
              </span>
            </div>
            <div className="inventory-list">
              {inventoryAlerts.map((item) => (
                <div className="inventory-row" key={item.id}>
                  <strong>{item.name}</strong>
                  <span className={`inv-bar ${item.tone}`}>
                    <i />
                  </span>
                  <span className="num">{item.stock}</span>
                  <span className={`state tag ${item.tone === "ok" ? "ok" : item.tone === "low" ? "warn" : "danger"}`}>
                    {item.state}
                  </span>
                </div>
              ))}
            </div>
            <div className="side-foot">
              低于 30% 安全库存自动提醒
              <button type="button" className="link" style={{ border: 0, background: "transparent" }} onClick={() => navigate("/library")}>
                查看库存
              </button>
            </div>
          </section>

          <section className="card side-card">
            <div className="card-head">
              <Tag size={13} />
              <h2>促销变更</h2>
              <span className="head-right">2 个适用</span>
            </div>
            <div className="promo-list">
              {promos.map((promo) => (
                <div className="promo-row" key={promo.id}>
                  <span className="promo-off">{promo.off}</span>
                  <span className="promo-text">
                    <strong>{promo.title}</strong>
                    {promo.detail}
                  </span>
                  <span className="tag warn">{promo.tag}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="card side-card">
            <div className="card-head">
              <BookOpen size={13} />
              <h2>今日知识</h2>
              <span className="head-right">1 条</span>
            </div>
            <div className="knowledge-quote">
              <p>
                <strong>换季红点先别急着换奶。</strong>先看皮肤与消化道信号，再讨论是否牛奶蛋白过敏；必要时建议就医。
              </p>
              <span className="source">▤《中国婴幼儿喂养指南（2024）》· 第 4 章</span>
              <button
                type="button"
                className="link"
                style={{ border: 0, background: "transparent", textAlign: "left" }}
                onClick={() => navigate("/customers/chen")}
              >
                生成给陈女士的话术 ›
              </button>
            </div>
          </section>

          <section className="card side-card">
            <div className="card-head">
              <CalendarClock size={13} />
              <h2>今日预约</h2>
              <span className="head-right">3 位</span>
            </div>
            <div className="revisit-list" style={{ padding: "8px 12px" }}>
              {queue.slice(1).map((entry) => {
                const customer = getCustomer(entry.customerId);
                return (
                  <button
                    key={entry.customerId}
                    type="button"
                    className="revisit-row"
                    style={{ border: 0, background: "transparent", textAlign: "left", width: "100%" }}
                    onClick={() => navigate(`/customers/${customer.id}`)}
                  >
                    <span className="dot" />
                    <strong>
                      {customer.name} · {customer.baby.age}
                    </strong>
                    <span className="date">{entry.time}</span>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
