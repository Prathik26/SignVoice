import { useState, useEffect } from "react";
import { ScanEye, Languages, ListChecks, TrendingUp, LayoutGrid, MessageSquare, X } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import Logo from "./Logo";
import LogoutIcon from "@/components/ui/logout-icon";
import LayoutDashboardIcon from "@/components/ui/layout-dashboard-icon";
import BookIcon from "@/components/ui/book-icon";
import UserIcon from "@/components/ui/user-icon";

const INK = "#1E1B4B";
const INK_2 = "#322C6D";
const PAPER = "#F6F4FC";
const SIGNAL = "#7C6FF0";
const AMBER = "#5B8DEF";
const MUTED = "#8D8AB3";
const CARD_BORDER = "#E4E1F5";

const API_BASE = "http://localhost:5000/api";

const NAV_ITEMS = [
  { key: "dashboard", icon: LayoutDashboardIcon, label: "Dashboard" },
  { key: "learn", icon: BookIcon, label: "Learn" },
  { key: "recognition", icon: ScanEye, label: "Recognition" },
  { key: "translation", icon: Languages, label: "Translation" },
  { key: "quiz", icon: ListChecks, label: "Quiz" },
  { key: "progress", icon: TrendingUp, label: "Progress" },
];

const MODULES = [
  { key: "learn", icon: BookIcon, title: "Learn", body: "Structured lessons that build your sign vocabulary." },
  { key: "recognition", icon: ScanEye, title: "Recognition", body: "Your webcam reads your signs and converts them to text or voice." },
  { key: "translation", icon: Languages, title: "Translation", body: "Turn speech or typed text into sign language demonstrations." },
  { key: "quiz", icon: ListChecks, title: "Quiz", body: "Test what you've learned so far." },
  { key: "progress", icon: TrendingUp, title: "Progress", body: "Track streaks, accuracy, and signs learned." },
];

const STATS = [
  { label: "Signs learned", value: "0" },
  { label: "Day streak", value: "0" },
  { label: "Quiz average", value: "—" },
];

// Placeholder split — swap for real numbers once Progress Tracking returns actual data.
const PROGRESS_DATA = [
  { name: "Learned", value:0 },
  { name: "Remaining", value: 100 },
];
const PROGRESS_COLORS = [SIGNAL, "#EAE7F7"];

export default function Dashboard({ onLogout, onNavigateProfile, onNavigateLearn }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [active, setActive] = useState("dashboard");
  const [hoveredModule, setHoveredModule] = useState(null);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [progressStats, setProgressStats] = useState({ signs_learned: 0, total_signs: 0 });

  // Real numbers from the Learn module instead of the placeholders above
  const statCards = STATS.map((st) =>
    st.label === "Signs learned" ? { ...st, value: String(progressStats.signs_learned) } : st
  );
  const progressData = [
    { name: "Learned", value: progressStats.signs_learned },
    { name: "Remaining", value: progressStats.total_signs > 0 ? Math.max(progressStats.total_signs - progressStats.signs_learned, 0) : 1 },
  ];

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Not logged in.");
      setLoading(false);
      return;
    }
    fetch(`${API_BASE}/progress`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((d) => setProgressStats({ signs_learned: d.signs_learned || 0, total_signs: d.total_signs || 0 }))
      .catch(() => {});
    fetch(`${API_BASE}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => {
        if (!res.ok) throw new Error("Session expired");
        return res.json();
      })
      .then((data) => setUser(data.user))
      .catch(() => setError("Couldn't load your account. Try logging in again."))
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    if (onLogout) onLogout();
  };

  const handleNavClick = (key) => {
    setActive(key);
    if (key === "learn" && onNavigateLearn) {
      onNavigateLearn();
    }
  };

  return (
    <div style={{ minHeight: "100vh", width: "100vw", display: "flex", background: PAPER, fontFamily: "Inter, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=Inter:wght@400;500;600&display=swap');
        html, body, #root { margin: 0; padding: 0; width: 100%; max-width: none; }
        body { display: block !important; place-items: normal !important; }
      `}</style>

      {/* Sidebar */}
      <div
        style={{
          width: 240,
          flexShrink: 0,
          minHeight: "100vh",
          background: `linear-gradient(180deg, ${INK} 0%, ${INK_2} 100%)`,
          display: "flex",
          flexDirection: "column",
          padding: "28px 18px",
          boxSizing: "border-box",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 9, fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 19, color: PAPER, padding: "0 10px", marginBottom: 36 }}>
          <Logo size={26} />
          SignVoice
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.key;
            return (
              <button
                key={item.key}
                onClick={() => handleNavClick(item.key)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "10px 12px",
                  borderRadius: 10,
                  border: "none",
                  background: isActive ? "rgba(124,111,240,0.25)" : "transparent",
                  color: isActive ? PAPER : MUTED,
                  fontSize: 14,
                  fontFamily: "Inter, sans-serif",
                  fontWeight: isActive ? 600 : 400,
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "background 0.15s, color 0.15s",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = "rgba(124,111,240,0.12)";
                    e.currentTarget.style.color = PAPER;
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = MUTED;
                  }
                }}
              >
                <Icon size={17} />
                {item.label}
              </button>
            );
          })}
        </div>

        <button
          onClick={onNavigateProfile}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 12px",
            borderRadius: 10,
            border: "none",
            background: "transparent",
            color: MUTED,
            fontSize: 14,
            fontFamily: "Inter, sans-serif",
            cursor: "pointer",
            textAlign: "left",
            marginBottom: 4,
          }}
        >
          <UserIcon size={17} />
          {user?.name?.split(" ")[0] || "Profile"}
        </button>

        <button
          onClick={() => setFeedbackOpen(true)}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 12px",
            borderRadius: 10,
            border: "none",
            background: "transparent",
            color: MUTED,
            fontSize: 14,
            fontFamily: "Inter, sans-serif",
            cursor: "pointer",
            textAlign: "left",
            marginBottom: 4,
          }}
        >
          <MessageSquare size={17} />
          Send feedback
        </button>

        <button
          onClick={handleLogout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: "10px 12px",
            background: "none",
            border: "none",
            color: MUTED,
            fontSize: 14,
            fontFamily: "Inter, sans-serif",
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          <LogoutIcon size={17} color={MUTED} />
          Log out
        </button>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, padding: "44px 48px", maxWidth: 900 }}>
        {loading ? (
          <p style={{ color: MUTED }}>Loading your dashboard...</p>
        ) : error ? (
          <p style={{ color: "#D14343" }}>{error}</p>
        ) : (
          <>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, fontWeight: 700, color: INK, margin: "0 0 4px" }}>
              Welcome back, {user?.name?.split(" ")[0] || "there"}
            </h1>
            <p style={{ color: MUTED, fontSize: 14, margin: "0 0 28px" }}>Here's where you left off.</p>
          </>
        )}

        {/* Hero continue-learning card */}
        <div
          style={{
            background: `linear-gradient(120deg, ${INK} 0%, ${INK_2} 100%)`,
            borderRadius: 18,
            padding: "28px 30px",
            marginBottom: 28,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 19, color: PAPER, marginBottom: 6 }}>
              Continue learning
            </div>
            <div style={{ fontSize: 13, color: MUTED }}>Pick up your next lesson — no progress yet, start when ready.</div>
          </div>
          <button
            onClick={() => onNavigateLearn && onNavigateLearn()}
            style={{
              background: SIGNAL,
              color: PAPER,
              border: "none",
              borderRadius: 10,
              padding: "10px 20px",
              fontFamily: "'Playfair Display', serif",
              fontWeight: 600,
              fontSize: 14,
              cursor: "pointer",
              flexShrink: 0,
            }}
          >
            Start
          </button>
        </div>

        {/* Stats + progress pie, side by side */}
        <div style={{ display: "flex", gap: 16, marginBottom: 32, alignItems: "stretch" }}>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
            {statCards.map((stat) => (
              <div key={stat.label} style={{ background: "#FFFFFF", border: `1px solid ${CARD_BORDER}`, borderRadius: 14, padding: "16px 18px", boxShadow: "0 1px 3px rgba(30,27,75,0.06)" }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700, color: INK }}>{stat.value}</div>
                <div style={{ fontSize: 12.5, color: MUTED, marginTop: 3 }}>{stat.label}</div>
              </div>
            ))}
          </div>

          <div
            style={{
              flex: 1,
              background: "#FFFFFF",
              border: `1px solid ${CARD_BORDER}`,
              borderRadius: 14,
              padding: "16px 18px",
              display: "flex",
              flexDirection: "column",
              boxShadow: "0 1px 3px rgba(30,27,75,0.06)",
            }}
          >
            <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 14, color: INK, marginBottom: 4 }}>
              Signs learned
            </div>
            <div style={{ fontSize: 12, color: MUTED, marginBottom: 10 }}>Out of the full sign vocabulary</div>
            <div style={{ width: 120, height: 120, margin: "0 auto" }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={progressData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={38}
                    outerRadius={56}
                    startAngle={90}
                    endAngle={-270}
                  >
                    {progressData.map((entry, i) => (
                      <Cell key={entry.name} fill={PROGRESS_COLORS[i]} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div style={{ display: "flex", justifyContent: "center", gap: 16, marginTop: 10 }}>
              {progressData.map((entry, i) => (
                <div key={entry.name} style={{ display: "flex", alignItems: "center", gap: 5 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: PROGRESS_COLORS[i], display: "inline-block" }} />
                  <span style={{ fontSize: 12, color: MUTED }}>{entry.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>


        {/* Module list — horizontal rows instead of a grid */}
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, fontWeight: 600, color: INK, marginBottom: 14 }}>
          Features
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            const isHovered = hoveredModule === mod.key;
            return (
              <button
                key={mod.key}
                onClick={() => {
                  if (mod.key === "learn" && onNavigateLearn) {
                    onNavigateLearn();
                  }
                }}
                onMouseEnter={() => setHoveredModule(mod.key)}
                onMouseLeave={() => setHoveredModule(null)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  background: "#FFFFFF",
                  border: `1px solid ${isHovered ? SIGNAL : CARD_BORDER}`,
                  borderRadius: 12,
                  padding: "14px 18px",
                  cursor: "pointer",
                  textAlign: "left",
                  fontFamily: "inherit",
                  transition: "border-color 0.15s, box-shadow 0.15s, transform 0.15s",
                  boxShadow: isHovered
                    ? "0 6px 16px rgba(30,27,75,0.12)"
                    : "0 1px 3px rgba(30,27,75,0.06)",
                  transform: isHovered ? "translateY(-1px)" : "translateY(0)",
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 9,
                    background: isHovered ? SIGNAL : PAPER,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    transition: "background 0.15s",
                  }}
                >
                  <Icon size={17} color={isHovered ? PAPER : SIGNAL} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 14.5, color: INK }}>{mod.title}</div>
                  <div style={{ fontSize: 12.5, color: MUTED, marginTop: 1 }}>{mod.body}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {feedbackOpen && <FeedbackModal onClose={() => setFeedbackOpen(false)} />}
    </div>
  );
}

function FeedbackModal({ onClose }) {
  const [category, setCategory] = useState("suggestion");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const submit = async () => {
    setError("");
    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_BASE}/feedback`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ category, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }
      setSent(true);
    } catch {
      setError("Can't reach the server.");
    } finally {
      setSaving(false);
    }
  };

  const CATEGORIES = [
    { key: "bug", label: "Bug" },
    { key: "suggestion", label: "Suggestion" },
    { key: "other", label: "Other" },
  ];

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(30,27,75,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 20 }}>
      <div style={{ background: "#FFFFFF", borderRadius: 16, padding: 28, width: "100%", maxWidth: 420, boxShadow: "0 24px 60px rgba(30,27,75,0.3)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 17, color: INK }}>
            {sent ? "Thanks!" : "Send feedback"}
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: MUTED }}><X size={18} /></button>
        </div>

        {sent ? (
          <p style={{ color: MUTED, fontSize: 14, lineHeight: 1.6 }}>
            Your feedback has been sent. We appreciate you taking the time.
          </p>
        ) : (
          <>
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              {CATEGORIES.map((c) => (
                <button
                  key={c.key}
                  onClick={() => setCategory(c.key)}
                  style={{
                    flex: 1,
                    padding: "8px 0",
                    borderRadius: 9,
                    border: `1px solid ${category === c.key ? SIGNAL : CARD_BORDER}`,
                    background: category === c.key ? "rgba(124,111,240,0.1)" : "#FFFFFF",
                    color: category === c.key ? SIGNAL : MUTED,
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>

            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="What's on your mind?"
              rows={5}
              style={{
                width: "100%",
                boxSizing: "border-box",
                padding: "12px 14px",
                fontSize: 14,
                fontFamily: "Inter, sans-serif",
                border: `1px solid ${CARD_BORDER}`,
                borderRadius: 10,
                outline: "none",
                resize: "vertical",
                marginBottom: 14,
              }}
            />

            {error && <p style={{ color: "#D14343", fontSize: 13, marginBottom: 10 }}>{error}</p>}

            <button
              onClick={submit}
              disabled={saving || !message.trim()}
              style={{
                width: "100%",
                padding: "11px 0",
                background: INK,
                color: PAPER,
                border: "none",
                borderRadius: 10,
                fontFamily: "'Playfair Display', serif",
                fontWeight: 600,
                fontSize: 14,
                cursor: "pointer",
                opacity: saving || !message.trim() ? 0.7 : 1,
              }}
            >
              {saving ? "Sending..." : "Send feedback"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}