import { useState } from "react";
import { Mail, Lock, User, Eye, EyeOff, ArrowRight } from "lucide-react";
import Logo from "./Logo";

const INK = "#1E1B4B";
const INK_2 = "#322C6D";
const PAPER = "#F6F4FC";
const SIGNAL = "#7C6FF0";
const MUTED = "#8D8AB3";
const API_BASE = "http://localhost:5000/api";

// Floating alphabet tiles on the right-hand panel (pure CSS, no images needed)
const TILES = [
  { l: "A", top: "8%",  left: "12%", size: 76, r: -8,  d: 0,   t: 6.5 },
  { l: "B", top: "6%",  left: "58%", size: 64, r: 7,   d: 1.2, t: 7.5 },
  { l: "L", top: "24%", left: "34%", size: 88, r: -4,  d: 0.6, t: 8 },
  { l: "S", top: "22%", left: "76%", size: 70, r: 10,  d: 2,   t: 6 },
  { l: "Y", top: "40%", left: "8%",  size: 66, r: 6,   d: 1.6, t: 7 },
  { l: "H", top: "42%", left: "58%", size: 80, r: -9,  d: 0.3, t: 8.5 },
];

function Field({ icon: Icon, type, placeholder, value, onChange, showToggle, visible, onToggle }) {
  return (
    <div style={{ position: "relative", marginBottom: 14 }}>
      <Icon
        size={17}
        color={MUTED}
        style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }}
      />
      <input
        type={showToggle ? (visible ? "text" : "password") : type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        style={{
          width: "100%",
          boxSizing: "border-box",
          padding: "14px 14px 14px 42px",
          fontSize: 14,
          fontFamily: "Inter, sans-serif",
          border: "1px solid #DEDBF0",
          borderRadius: 12,
          outline: "none",
          background: "#FFFFFF",
          color: INK,
          transition: "border-color 0.15s, box-shadow 0.15s",
        }}
        onFocus={(e) => {
          e.target.style.borderColor = SIGNAL;
          e.target.style.boxShadow = "0 0 0 3px rgba(124,111,240,0.15)";
        }}
        onBlur={(e) => {
          e.target.style.borderColor = "#DEDBF0";
          e.target.style.boxShadow = "none";
        }}
      />
      {showToggle && (
        <button
          type="button"
          onClick={onToggle}
          aria-label={visible ? "Hide password" : "Show password"}
          style={{
            position: "absolute",
            right: 12,
            top: "50%",
            transform: "translateY(-50%)",
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: 4,
            display: "flex",
          }}
        >
          {visible ? <EyeOff size={16} color={MUTED} /> : <Eye size={16} color={MUTED} />}
        </button>
      )}
    </div>
  );
}

export default function AuthPage({ onAuthSuccess, onBackHome, initialMode = "login", onForgotPassword }) {
  const [mode, setMode] = useState(initialMode);
  const [showPw, setShowPw] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async () => {
    if (loading) return;
    setError("");

    if (mode === "signup" && form.password !== form.confirm) {
      setError("Passwords don't match");
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/signup";
      const body =
        mode === "login"
          ? { email: form.email, password: form.password }
          : { name: form.name, email: form.email, password: form.password };

      const res = await fetch(`${API_BASE}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }

      localStorage.setItem("token", data.token);
      if (onAuthSuccess) onAuthSuccess(data.user, data.token);
    } catch (err) {
      setError("Can't reach the server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100vw",
        display: "flex",
        fontFamily: "Inter, sans-serif",
        background: "#FFFFFF",
        textAlign: "left",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=Inter:wght@400;500;600&display=swap');
        html, body, #root { margin: 0; padding: 0; width: 100%; max-width: none; text-align: left; }
        body { display: block !important; place-items: normal !important; }
        @keyframes av-float {
          0%, 100% { transform: translateY(0) rotate(var(--r, 0deg)); }
          50% { transform: translateY(-14px) rotate(var(--r, 0deg)); }
        }
        @media (max-width: 900px) { .av-right { display: none !important; } }
      `}</style>

      {/* Left — form */}
      <div style={{ flex: "1 1 50%", minHeight: "100vh", display: "flex", flexDirection: "column", boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "26px 48px" }}>
          <button
            onClick={onBackHome}
            style={{ display: "flex", alignItems: "center", gap: 10, background: "none", border: "none", padding: 0, cursor: "pointer", fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 20, color: INK }}
          >
            <Logo size={34} badge />
            SignVoice
          </button>
          <button
            onClick={onBackHome}
            style={{ background: "none", border: "none", color: MUTED, fontSize: 13, cursor: "pointer" }}
          >
            ← Back to home
          </button>
        </div>

        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "0 24px 48px" }}>
          <div
            style={{ width: "100%", maxWidth: 380 }}
            onKeyDown={(e) => { if (e.key === "Enter") handleSubmit(); }}
          >
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 32, fontWeight: 700, color: INK, margin: "0 0 8px" }}>
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h1>
            <p style={{ color: MUTED, fontSize: 15, margin: "0 0 24px" }}>
              {mode === "login"
                ? "Log in to continue learning and practicing."
                : "Start learning sign language today."}
            </p>

            {/* Segmented toggle */}
            <div style={{ display: "flex", background: "#EDEAFB", borderRadius: 12, padding: 4, marginBottom: 24 }}>
              {["login", "signup"].map((m) => {
                const active = mode === m;
                return (
                  <button
                    key={m}
                    onClick={() => { setMode(m); setError(""); }}
                    style={{
                      flex: 1,
                      padding: "10px 0",
                      border: "none",
                      borderRadius: 9,
                      cursor: "pointer",
                      fontFamily: "'Playfair Display', serif",
                      fontWeight: 600,
                      fontSize: 14,
                      color: active ? INK : MUTED,
                      background: active ? "#FFFFFF" : "transparent",
                      boxShadow: active ? "0 2px 8px rgba(30,27,75,0.12)" : "none",
                      transition: "all 0.2s ease",
                    }}
                  >
                    {m === "login" ? "Log in" : "Sign up"}
                  </button>
                );
              })}
            </div>

            {mode === "signup" && (
              <Field icon={User} type="text" placeholder="Full name" value={form.name} onChange={update("name")} />
            )}
            <Field icon={Mail} type="email" placeholder="Email address" value={form.email} onChange={update("email")} />
            <Field
              icon={Lock}
              type="password"
              placeholder="Password"
              value={form.password}
              onChange={update("password")}
              showToggle
              visible={showPw}
              onToggle={() => setShowPw(!showPw)}
            />
            {mode === "signup" && (
              <Field icon={Lock} type="password" placeholder="Confirm password" value={form.confirm} onChange={update("confirm")} />
            )}

            {mode === "login" && (
              <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 18, marginTop: -2 }}>
                <button
                  type="button"
                  onClick={onForgotPassword}
                  style={{ background: "none", border: "none", padding: 0, fontSize: 13, color: SIGNAL, cursor: "pointer", fontFamily: "inherit" }}
                >
                  Forgot password?
                </button>
              </div>
            )}

            {error && (
              <p style={{ color: "#D14343", fontSize: 13, margin: "0 0 14px" }}>{error}</p>
            )}

            <button
              onClick={handleSubmit}
              disabled={loading}
              style={{
                width: "100%",
                padding: "14px 0",
                marginTop: mode === "signup" ? 6 : 0,
                background: INK,
                color: PAPER,
                border: "none",
                borderRadius: 12,
                fontFamily: "'Playfair Display', serif",
                fontWeight: 600,
                fontSize: 15,
                cursor: loading ? "default" : "pointer",
                opacity: loading ? 0.7 : 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                transition: "background 0.15s, box-shadow 0.15s, transform 0.15s",
                boxShadow: "0 2px 6px rgba(30,27,75,0.18)",
              }}
              onMouseEnter={(e) => {
                if (loading) return;
                e.currentTarget.style.background = INK_2;
                e.currentTarget.style.boxShadow = "0 8px 18px rgba(30,27,75,0.28)";
                e.currentTarget.style.transform = "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                if (loading) return;
                e.currentTarget.style.background = INK;
                e.currentTarget.style.boxShadow = "0 2px 6px rgba(30,27,75,0.18)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              {loading ? "Please wait..." : mode === "login" ? "Log in" : "Create account"}
              {!loading && <ArrowRight size={16} />}
            </button>
          </div>
        </div>
      </div>

      {/* Right — floating alphabet tiles */}
      <div className="av-right" style={{ flex: "1 1 50%", padding: 16, boxSizing: "border-box" }}>
        <div
          style={{
            position: "relative",
            height: "100%",
            minHeight: "calc(100vh - 32px)",
            borderRadius: 28,
            overflow: "hidden",
            background: `radial-gradient(circle at 85% 12%, rgba(124,111,240,0.55) 0%, transparent 45%), radial-gradient(circle at 10% 90%, rgba(91,141,239,0.35) 0%, transparent 45%), linear-gradient(160deg, ${INK} 0%, ${INK_2} 100%)`,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            padding: 40,
            boxSizing: "border-box",
          }}
        >
          {TILES.map((t) => (
            <div
              key={t.l}
              style={{
                "--r": `${t.r}deg`,
                position: "absolute",
                top: t.top,
                left: t.left,
                width: t.size,
                height: t.size,
                borderRadius: 20,
                background: "rgba(255,255,255,0.10)",
                border: "1px solid rgba(255,255,255,0.22)",
                backdropFilter: "blur(6px)",
                WebkitBackdropFilter: "blur(6px)",
                boxShadow: "0 12px 32px rgba(0,0,0,0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "'Playfair Display', serif",
                fontWeight: 700,
                fontSize: t.size * 0.5,
                color: PAPER,
                animation: `av-float ${t.t}s ease-in-out ${t.d}s infinite`,
              }}
            >
              {t.l}
            </div>
          ))}

          <div style={{ position: "relative", fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 40, lineHeight: 1.15, color: PAPER, marginBottom: 24 }}>
            <div>Learn.</div>
            <div style={{ color: MUTED }}>Practice.</div>
            <div style={{ color: SIGNAL }}>Communicate.</div>
          </div>

          <div
            style={{
              position: "relative",
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.16)",
              borderRadius: 16,
              padding: "18px 20px",
              backdropFilter: "blur(6px)",
              WebkitBackdropFilter: "blur(6px)",
              maxWidth: 420,
            }}
          >
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: PAPER, fontStyle: "italic" }}>
              "My deaf coworker signed something to me, and I actually understood it. First time that's ever happened."
            </p>
            <div style={{ marginTop: 10, fontSize: 13, color: MUTED, fontFamily: "'Playfair Display', serif" }}>
              — Aditya, SignVoice learner
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}