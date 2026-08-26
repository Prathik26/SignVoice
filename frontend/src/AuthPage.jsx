import { useState } from "react";
import { Mail, Lock, User, Eye, EyeOff, ArrowRight } from "lucide-react";
import Logo from "./Logo";

const INK = "#1E1B4B";
const INK_2 = "#322C6D";
const PAPER = "#F6F4FC";
const SIGNAL = "#7C6FF0";
const AMBER = "#5B8DEF";
const MUTED = "#8D8AB3";

// (waveform removed — left panel is text-only)

function Field({ icon: Icon, type, placeholder, value, onChange, showToggle, visible, onToggle }) {
  return (
    <div style={{ position: "relative", marginBottom: 16 }}>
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
          padding: "13px 14px 13px 42px",
          fontSize: 14,
          fontFamily: "Inter, sans-serif",
          border: `1px solid #DEDBF0`,
          borderRadius: 10,
          outline: "none",
          background: "#FFFFFF",
          color: INK,
          boxShadow: "0 1px 2px rgba(30,27,75,0.04)",
          transition: "border-color 0.15s, box-shadow 0.15s",
        }}
        onFocus={(e) => {
          e.target.style.borderColor = SIGNAL;
          e.target.style.boxShadow = "0 0 0 3px rgba(124,111,240,0.15)";
        }}
        onBlur={(e) => {
          e.target.style.borderColor = "#DEDBF0";
          e.target.style.boxShadow = "0 1px 2px rgba(30,27,75,0.04)";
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

const API_BASE = "http://localhost:5000/api";

export default function AuthPage({ onAuthSuccess, onBackHome, initialMode = "login" }) {
  const [mode, setMode] = useState(initialMode);
  const [showPw, setShowPw] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async () => {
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
        background: PAPER,
        textAlign: "left",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=Inter:wght@400;500;600&display=swap');
        @keyframes pulse { 0%,100% { opacity: 0.55; r: 5; } 50% { opacity: 1; r: 7; } }
        html, body, #root { margin: 0; padding: 0; width: 100%; max-width: none; text-align: left; }
        body { display: block !important; place-items: normal !important; }
      `}</style>

      <button
        onClick={onBackHome}
        style={{
          position: "fixed",
          top: 20,
          left: 20,
          zIndex: 10,
          display: "flex",
          alignItems: "center",
          gap: 6,
          background: "rgba(30,27,75,0.45)",
          backdropFilter: "blur(6px)",
          border: "1px solid rgba(255,255,255,0.18)",
          borderRadius: 20,
          padding: "6px 14px",
          color: PAPER,
          fontSize: 13,
          fontWeight: 500,
          cursor: "pointer",
        }}
      >
        ← Back to home
      </button>

      {/* Left panel */}
      <div
        style={{
          flex: "0 0 42%",
          minHeight: "100vh",
          background: `linear-gradient(160deg, ${INK} 0%, ${INK_2} 100%)`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px 44px 48px",
          boxSizing: "border-box",
          textAlign: "left",
        }}
        className="signvoice-left"
      >
        <div>
          <button
            onClick={onBackHome}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              fontFamily: "'Playfair Display', serif",
              fontWeight: 700,
              fontSize: 22,
              letterSpacing: "0.02em",
              color: PAPER,
              background: "none",
              border: "none",
              padding: 0,
              cursor: "pointer",
            }}
          >
            <Logo size={30} />
            SignVoice
          </button>
          <p style={{ color: MUTED, fontSize: 14, marginTop: 8, maxWidth: 260, lineHeight: 1.6 }}>
            Bringing communication through sign language.
          </p>
        </div>

        <div
          style={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 700,
            fontSize: 40,
            lineHeight: 1.15,
            color: PAPER,
          }}
        >
          <div>Learn.</div>
          <div style={{ color: MUTED }}>Practice.</div>
          <div style={{ color: SIGNAL }}>Communicate.</div>
        </div>

        <div style={{ maxWidth: 280 }}>
          <div
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 42,
              lineHeight: 0.5,
              color: SIGNAL,
              opacity: 0.6,
            }}
          >
            "
          </div>
          <p
            style={{
              fontSize: 16,
              lineHeight: 1.6,
              color: PAPER,
              fontStyle: "italic",
              margin: "8px 0 0",
            }}
          >
            I signed my first full sentence to my little sister last week. She just smiled — that's when I knew this was working.
          </p>
          <div
            style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: 42,
              lineHeight: 0.5,
              color: SIGNAL,
              opacity: 0.6,
              textAlign: "right",
              margin: "0 0 6px",
            }}
          >
            "
          </div>
          <div style={{ fontSize: 13, color: MUTED, fontFamily: "'Playfair Display', serif" }}>
            — Lolakshi, SignVoice learner
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              width: 7,
              height: 7,
              borderRadius: "50%",
              background: SIGNAL,
              display: "inline-block",
              animation: "pulse 2.8s ease-in-out infinite",
            }}
          />
          <span style={{ color: MUTED, fontSize: 12, letterSpacing: "0.04em", fontFamily: "'Playfair Display', serif" }}>
            recognizing gestures in real time
          </span>
        </div>
      </div>

      {/* Right panel */}
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
        }}
      >
        <div style={{ width: "100%", maxWidth: 380 }}>
          <div style={{ display: "flex", marginBottom: 28, borderBottom: "1px solid #DEDBF0" }}>
            {["login", "signup"].map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                style={{
                  flex: 1,
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "0 0 14px",
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 600,
                  fontSize: 15,
                  color: mode === m ? INK : MUTED,
                  borderBottom: mode === m ? `2px solid ${SIGNAL}` : "2px solid transparent",
                  marginBottom: -1,
                  transition: "color 0.15s",
                }}
                onMouseEnter={(e) => {
                  if (mode !== m) e.currentTarget.style.color = INK;
                }}
                onMouseLeave={(e) => {
                  if (mode !== m) e.currentTarget.style.color = MUTED;
                }}
              >
                {m === "login" ? "Log in" : "Sign up"}
              </button>
            ))}
          </div>

          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, fontWeight: 600, color: INK, margin: "0 0 6px" }}>
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p style={{ color: MUTED, fontSize: 14, margin: "0 0 28px" }}>
            {mode === "login"
              ? "Log in to continue learning and practicing."
              : "Start learning sign language today."}
          </p>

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
            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 20, marginTop: -4 }}>
              <a href="#" style={{ fontSize: 13, color: SIGNAL, textDecoration: "none" }}>
                Forgot password?
              </a>
            </div>
          )}

          {error && (
            <p style={{ color: "#D14343", fontSize: 13, marginBottom: 14, marginTop: -6 }}>
              {error}
            </p>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            style={{
              width: "100%",
              padding: "13px 0",
              background: INK,
              color: PAPER,
              border: "none",
              borderRadius: 10,
              fontFamily: "'Playfair Display', serif",
              fontWeight: 600,
              fontSize: 15,
              cursor: loading ? "default" : "pointer",
              opacity: loading ? 0.7 : 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              marginTop: mode === "signup" ? 8 : 0,
              transition: "background 0.15s, box-shadow 0.15s, transform 0.15s",
              boxShadow: "0 2px 6px rgba(30,27,75,0.18)",
            }}
            onMouseEnter={(e) => {
              if (loading) return;
              e.currentTarget.style.background = INK_2;
              e.currentTarget.style.boxShadow = "0 6px 16px rgba(30,27,75,0.28)";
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

          <p style={{ textAlign: "center", fontSize: 13, color: MUTED, marginTop: 22 }}>
            {mode === "login" ? "New to SignVoice?" : "Already have an account?"}{" "}
            <button
              onClick={() => setMode(mode === "login" ? "signup" : "login")}
              style={{ background: "none", border: "none", color: SIGNAL, fontWeight: 600, cursor: "pointer", padding: 0, fontSize: 13 }}
            >
              {mode === "login" ? "Sign up" : "Log in"}
            </button>
          </p>
        </div>
      </div>

      <style>{`
        @media (max-width: 760px) {
          .signvoice-left { display: none !important; }
        }
      `}</style>
    </div>
  );
}