import {
  Bell,
  Layers3,
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  ReceiptText,
  Search,
  Settings,
  Sparkles,
  Users,
} from "lucide-react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { store } from "../data/mock";
import { clearSession, getProfile } from "../api/auth";
import { useToast } from "./Toast";

const navItems = [
  { to: "/today", label: "今日", icon: LayoutDashboard },
  { to: "/reception/chen", label: "接待", icon: MessageSquareText },
  { to: "/customers/chen", label: "顾客", icon: Users },
  { to: "/library", label: "资源库", icon: Layers3 },
  { to: "/orders", label: "订单", icon: ReceiptText },
];

function sectionFor(pathname: string) {
  if (pathname.startsWith("/reception")) return "接待工作台";
  if (pathname.startsWith("/customers")) return "顾客档案";
  if (pathname.startsWith("/library")) return "资源库";
  if (pathname.startsWith("/orders")) return "订单";
  return "今日";
}

export function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const { show } = useToast();
  const section = sectionFor(location.pathname);
  const profile = getProfile();
  const displayName = profile?.displayName ?? store.guide;
  const storeName = profile?.storeId === "store-001" || !profile ? store.name : `门店 ${profile.storeId}`;

  const signOut = () => {
    clearSession();
    navigate("/login", { replace: true });
  };

  return (
    <div className="app-shell">
      <aside className="rail" aria-label="主导航">
        <div className="rail-logo" aria-hidden="true">
          <Sparkles size={22} />
        </div>
        {navItems.map(({ to, label, icon: Icon }) => {
          const active =
            location.pathname === to ||
            (to !== "/today" && location.pathname.startsWith(to.split("/").slice(0, 2).join("/")));
          return (
            <NavLink
              key={to}
              to={to}
              className={`rail-item${active ? " active" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              <Icon />
              <span>{label}</span>
            </NavLink>
          );
        })}
        <div className="rail-spacer" />
        <button
          type="button"
          className="rail-item"
          onClick={() => show("设置将在后续版本开放")}
          aria-label="设置"
        >
          <Settings />
          <span>设置</span>
        </button>
        <div className="rail-avatar" aria-hidden="true">
          {displayName.slice(0, 1)}
        </div>
      </aside>

      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <div className="crumb-line">
              <strong>{section}</strong>
              <span>{storeName}</span>
              <span className="store-live">
                <i />
                {store.status}
              </span>
            </div>
            <div className="crumb-line">
              {store.dateLabel} · 你好，{displayName}
              {profile ? ` · ${profile.role === "MANAGER" ? "店长" : "导购"}` : ""}
            </div>
          </div>

          <div className="command" role="search">
            <span className="command-spark" aria-hidden="true">
              <Sparkles />
            </span>
            <span className="command-ph">让 AI 帮你做任何事：查顾客、找商品、写话术…</span>
            <span className="command-key">⌘ K</span>
          </div>

          <div className="top-actions">
            <div className="agent-status">
              <span className="pulse" />
              <strong>Agent</strong> 在线
            </div>
            <button type="button" className="icon-btn" aria-label="搜索" onClick={() => show("全局搜索将在 M1 开放")}>
              <Search size={15} />
            </button>
            <button type="button" className="icon-btn" aria-label="通知" onClick={() => show("3 条通知：库存、促销、回访")}>
              <Bell size={15} />
              <span className="badge">3</span>
            </button>
            <div className="avatar" aria-label={`${displayName}的头像`}>
              {displayName.slice(0, 1)}
            </div>
            <button type="button" className="icon-btn" aria-label="退出登录" onClick={signOut}>
              <LogOut size={15} />
            </button>
          </div>
        </header>

        <main className="page-scroll">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
