import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { login } from "../api/auth";

export function Login() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("babycare123");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(username.trim(), password);
      navigate("/today", { replace: true });
    } catch (exception) {
      setError(exception instanceof Error ? exception.message : "登录失败");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        background: "radial-gradient(900px 600px at 50% -10%, #16233c, #0b1424 70%)",
        padding: 24,
      }}
    >
      <form
        onSubmit={submit}
        style={{
          width: 360,
          background: "#fff",
          borderRadius: 16,
          padding: 28,
          boxShadow: "0 30px 80px rgba(4,12,24,.45)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
          <span
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              display: "grid",
              placeItems: "center",
              background: "linear-gradient(145deg,#3a63e8,#2a4ccb)",
              color: "#fff",
            }}
          >
            <Sparkles size={17} />
          </span>
          <div>
            <div style={{ fontSize: 15, fontWeight: 650 }}>BabyCare Agent</div>
            <div style={{ fontSize: 10, color: "var(--a-ink-3)" }}>门店智能导购 · 登录</div>
          </div>
        </div>

        <label style={{ display: "block", fontSize: 10, color: "var(--a-ink-2)", marginBottom: 4 }}>账号</label>
        <input
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          autoComplete="username"
          style={{
            width: "100%",
            height: 38,
            border: "1px solid var(--a-line-strong)",
            borderRadius: 8,
            padding: "0 10px",
            fontSize: 12,
            marginBottom: 12,
          }}
        />

        <label style={{ display: "block", fontSize: 10, color: "var(--a-ink-2)", marginBottom: 4 }}>密码</label>
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          style={{
            width: "100%",
            height: 38,
            border: "1px solid var(--a-line-strong)",
            borderRadius: 8,
            padding: "0 10px",
            fontSize: 12,
            marginBottom: 14,
          }}
        />

        {error ? (
          <div
            role="alert"
            style={{
              background: "var(--a-danger-soft)",
              color: "var(--a-danger)",
              border: "1px solid #f0d6d6",
              borderRadius: 8,
              padding: "7px 9px",
              fontSize: 10,
              marginBottom: 12,
            }}
          >
            {error}
          </div>
        ) : null}

        <button
          type="submit"
          className="btn btn-primary"
          disabled={busy || !username.trim() || !password}
          style={{ width: "100%", height: 40 }}
        >
          {busy ? "登录中…" : "登录"}
        </button>

        <div style={{ marginTop: 14, fontSize: 9, lineHeight: 1.6, color: "var(--a-ink-3)" }}>
          演示账号：admin（店长 · 万象城） / guide1（导购 · 万象城） / guide2（导购 · store-002）
          <br />
          默认密码：babycare123（部署前请修改）
        </div>
      </form>
    </div>
  );
}