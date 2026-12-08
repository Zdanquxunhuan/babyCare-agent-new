import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  Check,
  History,
  MessageSquareText,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { PageHeader } from "../components/PageHeader";
import { useToast } from "../components/Toast";
import { customers as mockCustomers, followupTasks, money, ordersForCustomer } from "../data/mock";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useCustomers, useFollowups, useOrders } from "../api/useCatalog";
import { completeFollowup } from "../api/client";
import { toCustomer, toOrder } from "../api/adapt";

const customerTabs = [
  { id: "overview", label: "概览" },
  { id: "orders", label: "历史订单" },
  { id: "followup", label: "回访记录" },
];

export function Customer() {
  const { customerId } = useParams();
  const [activeId, setActiveId] = useState(customerId ?? "chen");
  const [tab, setTab] = useState("overview");
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { show } = useToast();
  const customerQuery = useCustomers();
  const orderQuery = useOrders();
  const followupQuery = useFollowups(activeId);
  const queryClient = useQueryClient();

  const customerList = customerQuery.data ? customerQuery.data.map(toCustomer) : mockCustomers;
  const customer = customerList.find((item) => item.id === activeId) ?? customerList[0] ?? mockCustomers[0];
  const orders = orderQuery.data
    ? orderQuery.data.map(toOrder).filter((order) => order.customerId === customer.id)
    : ordersForCustomer(customer.id);

  const tasks = followupQuery.data
    ? followupQuery.data.map((item) => ({
        id: item.id,
        title: item.title,
        detail: item.detail,
        due: new Date(item.dueAt).toLocaleString("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }),
        done: item.status === "done",
      }))
    : followupTasks
        .filter((task) => task.customerId === customer.id)
        .map((task) => ({ id: task.id, title: task.title, detail: task.detail, due: task.due, done: false }));

  const pendingTasks = tasks.filter((task) => !task.done);
  const visibleCustomers = customerList.filter((item) => item.name.includes(query) || item.phone.includes(query));
  const sourceLabel = customerQuery.data ? "API 顾客档案" : customerQuery.isError ? "本地样例 · API 不可用" : "本地样例";

  const toggleTask = (id: string, title: string) => {
    if (!followupQuery.data) {
      show("回访 API 未连接，暂时无法完成");
      return;
    }
    completeFollowup(id)
      .then(async () => {
        await queryClient.invalidateQueries({ queryKey: ["followups", activeId] });
        show(`已完成回访：${title}`);
      })
      .catch(() => show("完成回访失败，请重试"));
  };

  return (
    <div className="page">
      <PageHeader
        title="顾客档案"
        subtitle={`档案、历史订单、回访任务在同一个页面；点“去接待”直接带顾客上下文进入 AI 工作台 · ${sourceLabel}`}
        actions={
          <>
            <button type="button" className="btn" onClick={() => show("已创建回访任务：今天 18:00")}>
              <CalendarClock size={13} />
              发起回访
            </button>
            <button type="button" className="btn btn-primary" onClick={() => navigate(`/reception/${customer.id}`)}>
              <MessageSquareText size={13} />
              去接待
            </button>
          </>
        }
      />

      <div className="customer-layout">
        <section className="card customer-list">
          <div className="card-head">
            <Users size={13} />
            <h2>顾客列表</h2>
            <span className="head-right">128 位</span>
          </div>
          <div className="customer-search">
            <Search />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="搜索姓名 / 手机 / 宝宝月龄"
              aria-label="搜索顾客"
              style={{ border: 0, background: "transparent", outline: 0, width: "100%", fontSize: 8 }}
            />
          </div>
          <div className="customer-filters">
            <span className="filter-chip on">全部</span>
            <span className="filter-chip">待回访 3</span>
            <span className="filter-chip">高价值 12</span>
          </div>
          <div className="customer-list-body">
            {visibleCustomers.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`customer-row${item.id === customer.id ? " on" : ""}`}
                onClick={() => setActiveId(item.id)}
              >
                <span className={`customer-avatar ${item.tone}`}>{item.name.slice(0, 1)}</span>
                <span className="customer-info">
                  <span className="customer-name">
                    {item.name}
                    <span className="tag blue">{item.level}</span>
                  </span>
                  <span className="customer-meta">
                    {item.phone} · {item.baby.age}
                  </span>
                  <span className="customer-tags">
                    {item.tags.slice(0, 2).map((tag) => (
                      <span key={tag} className={`tag${tag.includes("待回访") ? " warn" : ""}`}>
                        {tag}
                      </span>
                    ))}
                  </span>
                  <span className="customer-note">{item.lastVisit}</span>
                </span>
                <span className="customer-spend">
                  <strong>{money(item.totalSpend)}</strong>
                  <span>消费</span>
                </span>
              </button>
            ))}
          </div>
          <div className="customer-list-foot">显示 {visibleCustomers.length} / 128 · 按最近到店排序</div>
        </section>

        <div className="customer-center">
          <section className="card profile-card">
            <div className={`profile-big-avatar ${customer.tone}`}>{customer.name.slice(0, 1)}</div>
            <div className="profile-main">
              <div className="profile-name">
                {customer.name}
                <span className="tag warn">
                  {customer.level} {customer.level === "L2" ? "金卡" : customer.level === "L3" ? "黑卡" : "会员"}
                </span>
              </div>
              <div className="profile-meta">
                <span>{customer.phone}</span>
                <span className="dot" />
                <span>
                  {customer.baby.name} · {customer.baby.age} · {customer.baby.gender}
                </span>
                <span className="dot" />
                <span>{customer.baby.feeding}</span>
                <span className="dot" />
                <span>{customer.lastVisit}</span>
              </div>
              <div className="profile-tags">
                {customer.tags.map((tag) => (
                  <span key={tag} className={`tag${tag.includes("低敏") || tag.includes("红点") ? " warn" : ""}`}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="profile-stats">
              <div className="profile-stat">
                <label>累计消费</label>
                <strong>{money(customer.totalSpend)}</strong>
              </div>
              <div className="profile-stat">
                <label>积分</label>
                <strong>{customer.points.toLocaleString("zh-CN")}</strong>
              </div>
              <div className="profile-stat">
                <label>回访</label>
                <strong>2 次</strong>
              </div>
            </div>
          </section>

          <section className="card" style={{ overflow: "hidden" }}>
            <div className="customer-tabs">
              {customerTabs.map((item) => (
                <button key={item.id} type="button" className={`customer-tab${tab === item.id ? " on" : ""}`} onClick={() => setTab(item.id)}>
                  {item.label}
                  {item.id === "orders" ? <span className="tag" style={{ marginLeft: 4 }}>{orders.length}</span> : null}
                  {item.id === "followup" ? <span className="tag" style={{ marginLeft: 4 }}>{tasks.length}</span> : null}
                </button>
              ))}
            </div>

            {tab === "overview" ? (
              <div className="customer-content" style={{ padding: 12 }}>
                <div className="customer-subpanel">
                  <div className="customer-subhead">
                    <h3>顾客画像</h3>
                    <span className="right">AI 已读档</span>
                  </div>
                  <div className="profile-grid">
                    <div className="field">
                      <label>宝宝月龄</label>
                      <strong>{customer.baby.age} · {customer.baby.gender}</strong>
                    </div>
                    <div className="field">
                      <label>喂养方式</label>
                      <strong>{customer.baby.feeding}</strong>
                    </div>
                    <div className="field">
                      <label>关注重点</label>
                      <strong>{customer.focus}</strong>
                    </div>
                    <div className="field">
                      <label>预算区间</label>
                      <strong>{customer.budget}</strong>
                    </div>
                    <div className="field">
                      <label>品牌偏好</label>
                      <strong>{customer.brandPreference}</strong>
                    </div>
                    <div className={`field ${customer.missing.length ? "missing" : ""}`}>
                      <label>待确认</label>
                      <strong>{customer.missing.length ? customer.missing.join(" / ") : "无"}</strong>
                    </div>
                  </div>
                  <div className="customer-subhead" style={{ marginTop: 10 }}>
                    <h3>最近回访</h3>
                    <span className="right">2 条</span>
                  </div>
                  <div className="revisit-list">
                    <div className="revisit-row">
                      <span className="dot" />
                      <strong>换季红点护理提醒</strong>
                      <span className="date">12/01</span>
                    </div>
                    <div className="revisit-row">
                      <span className="dot" />
                      <strong>上次 A2 3 段使用反馈</strong>
                      <span className="date">11/20</span>
                    </div>
                  </div>
                </div>

                <div className="customer-subpanel">
                  <div className="customer-subhead">
                    <h3>最近订单</h3>
                    <span className="right">{orders.length} 单</span>
                  </div>
                  <div className="mini-orders">
                    {orders.slice(0, 3).map((order) => (
                      <div className="mini-order" key={order.id}>
                        <div className="top">
                          <span>{order.id}</span>
                          <span className="status">已完成</span>
                        </div>
                        <strong>{order.items.map((item) => item.name).join(" + ")}</strong>
                        <span>
                          {money(order.total)} · {order.timeLabel}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="customer-subhead" style={{ marginTop: 10 }}>
                    <h3>下一步</h3>
                  </div>
                  <div className="revisit-list">
                    <div className="revisit-row">
                      <span className="dot" />
                      <strong>确认过敏诊断</strong>
                      <span className="date">待做</span>
                    </div>
                    <div className="revisit-row">
                      <span className="dot" />
                      <strong>3 天后回访试喂情况</strong>
                      <span className="date">12/07</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {tab === "orders" ? (
              <div style={{ padding: 12 }}>
                {orders.length ? (
                  orders.map((order) => (
                    <div className="mini-order" key={order.id} style={{ padding: "7px 0" }}>
                      <div className="top">
                        <span>{order.id}</span>
                        <span className="status">{order.status === "done" ? "已完成" : order.status === "pay" ? "待付款" : "已退款"}</span>
                      </div>
                      <strong>{order.items.map((item) => `${item.name} ×${item.qty}`).join(" + ")}</strong>
                      <span>
                        {money(order.total)} · {order.createdAt} · {order.payment}
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="empty">
                    <History />
                    还没有订单。完成接待后会自动出现。
                  </div>
                )}
              </div>
            ) : null}

            {tab === "followup" ? (
              <div style={{ padding: 12 }}>
                {tasks.length ? (
                  tasks.map((task) => (
                    <div className="task-item" key={task.id} style={{ marginBottom: 6 }}>
                      <div className="task-top">
                        <strong>{task.title}</strong>
                        <span className="due">{task.due}</span>
                      </div>
                      <p>{task.detail}</p>
                      <div className="task-actions">
                        <button type="button" className="primary" onClick={() => toggleTask(task.id, task.title)}>
                          {task.done ? "已完成" : "标记完成"}
                        </button>
                        <button type="button" onClick={() => show("已延后到今天 20:00")}>
                          延后
                        </button>
                        <button type="button" onClick={() => navigate(`/reception/${customer.id}`)}>
                          转接待
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="empty">
                    <Check />
                    没有待回访任务。完成订单后会自动生成。
                  </div>
                )}
              </div>
            ) : null}
          </section>
        </div>

        <aside className="customer-side">
          <section className="card ai-summary">
            <div className="card-head">
              <Sparkles size={13} />
              <h2>AI 顾客摘要</h2>
              <span className="head-right">已读档案 + 2 次会话</span>
            </div>
            <div className="ai-summary-body">
              {customer.id === "chen" ? (
                <>
                  <p>
                    陈女士最近两次到店都在问低敏奶粉；宝宝有红点与吐奶，<strong>过敏诊断未确认</strong>。上次购买 A2 3 段，反馈“消化还可以”。
                  </p>
                  <div className="ai-summary-step">
                    <span className="n">01</span>
                    <span>先确认“是否已就医”，再决定试喂或换奶。</span>
                  </div>
                  <div className="ai-summary-step">
                    <span className="n">02</span>
                    <span>回访重点：红点是否缓解、吐奶频次、便便状态。</span>
                  </div>
                  <div className="ai-summary-step">
                    <span className="n">03</span>
                    <span>下次推荐：小罐适度水解 + 低敏护理，不一次囤货。</span>
                  </div>
                  <div className="ai-summary-source">来源：会员档案 · 2 次会话 · 喂养指南 2024</div>
                </>
              ) : (
                <>
                  <p>
                    {customer.name} 的档案已接入：{customer.baby.name} {customer.baby.age}，{customer.baby.feeding}；关注
                    <strong>{customer.focus}</strong>，预算 {customer.budget}。
                  </p>
                  <div className="ai-summary-step">
                    <span className="n">01</span>
                    <span>先补齐待确认项：{customer.missing.length ? customer.missing.join(" / ") : "暂无"}。</span>
                  </div>
                  <div className="ai-summary-step">
                    <span className="n">02</span>
                    <span>结合最近订单与预算，给 1–3 个有依据的候选。</span>
                  </div>
                  <div className="ai-summary-step">
                    <span className="n">03</span>
                    <span>回访按购买周期与联系偏好安排，不群发。</span>
                  </div>
                  <div className="ai-summary-source">来源：会员档案 · 最近订单</div>
                </>
              )}
            </div>
            <button type="button" className="ai-summary-action" onClick={() => show("已生成回访话术草稿")}>
              生成回访话术
            </button>
          </section>

          <section className="card">
            <div className="card-head">
              <CalendarClock size={13} />
              <h2>回访任务</h2>
              <span className="head-right">{tasks.length} 个</span>
            </div>
            <div className="task-list">
              {pendingTasks.slice(0, 2).map((task) => (
                <div className="task-item" key={task.id}>
                  <div className="task-top">
                    <strong>{task.title}</strong>
                    <span className="due">{task.due}</span>
                  </div>
                  <p>{task.detail}</p>
                  <div className="task-actions">
                    <button type="button" className="primary" onClick={() => toggleTask(task.id, task.title)}>
                      {task.done ? "已完成" : "完成"}
                    </button>
                    <button type="button" onClick={() => show("已延后")}>
                      延后
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <BookOpen size={13} />
              <h2>偏好与联系</h2>
            </div>
            <div className="pref-list">
              <div className="pref-row">
                <span>联系时间</span>
                <strong>工作日 18:00 后</strong>
              </div>
              <div className="pref-row">
                <span>联系渠道</span>
                <strong>微信优先</strong>
              </div>
              <div className="pref-row">
                <span>价格敏感</span>
                <strong>中 · 预算 300</strong>
              </div>
              <div className="pref-row">
                <span>品牌态度</span>
                <strong>愿意尝试温和配方</strong>
              </div>
              <div className="pref-row">
                <span>礼盒偏好</span>
                <strong>有 · 送礼场景</strong>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
