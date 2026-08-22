import { useState, useEffect } from "react";
import { BookOpen, ScanEye, Languages, ListChecks, TrendingUp, LogOut, LayoutGrid } from "lucide-react";
import { PieChart, Pie, Cell, Legend, Tooltip, ResponsiveContainer } from "recharts";
import Logo from "./Logo";

const INK = "#1E1B4B";
const INK_2 = "#322C6D";
const PAPER = "#F6F4FC";
const SIGNAL = "#7C6FF0";
const AMBER = "#5B8DEF";
const MUTED = "#8D8AB3";
const CARD_BORDER = "#E4E1F5";

const API_BASE = "http://localhost:5000/api";

const NAV_ITEMS = [
  { key: "dashboard", icon: LayoutGrid, label: "Dashboard" },
  { key: "learn", icon: BookOpen, label: "Learn" },
  { key: "recognition", icon: ScanEye, label: "Recognition" },
  { key: "translation", icon: Languages, label: "Translation" },
  { key: "quiz", icon: ListChecks, label: "Quiz" },
  { key: "progress", icon: TrendingUp, label: "Progress" },
];

const MODULES = [
  { key: "learn", icon: BookOpen, title: "Learn", body: "Structured lessons that build your sign vocabulary." },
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
  { name: "Learned", value: 12 },
  { name: "Remaining", value: 88 },
];
const PROGRESS_COLORS = [SIGNAL, "#EAE7F7"];

export default function Dashboard({ onLogout }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [active, setActive] = useState("dashboard");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Not logged in.");
      setLoading(false);
      return;
    }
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

  return (
    <div style={{ minHeight: "100vh", width: "100vw", display: "flex", background: PAPER, fontFamily: "Inter, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&display=swap');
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
        <div style={{ display: "flex", alignItems: "center", gap: 9, fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 19, color: PAPER, padding: "0 10px", marginBottom: 36 }}>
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
                onClick={() => setActive(item.key)}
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
                }}
              >
                <Icon size={17} />
                {item.label}
              </button>
            );
          })}
        </div>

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
          <LogOut size={17} />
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
            <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 26, fontWeight: 700, color: INK, margin: "0 0 4px" }}>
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
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 19, color: PAPER, marginBottom: 6 }}>
              Continue learning
            </div>
            <div style={{ fontSize: 13, color: MUTED }}>Pick up your next lesson — no progress yet, start when ready.</div>
          </div>
          <button
            style={{
              background: SIGNAL,
              color: PAPER,
              border: "none",
              borderRadius: 10,
              padding: "10px 20px",
              fontFamily: "'Space Grotesk', sans-serif",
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
            {STATS.map((stat) => (
              <div key={stat.label} style={{ background: "#FFFFFF", border: `1px solid ${CARD_BORDER}`, borderRadius: 14, padding: "16px 18px" }}>
                <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 22, fontWeight: 700, color: INK }}>{stat.value}</div>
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
            }}
          >
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: 14, color: INK, marginBottom: 4 }}>
              Signs learned
            </div>
            <div style={{ fontSize: 12, color: MUTED, marginBottom: 6 }}>Out of the full sign vocabulary</div>
            <div style={{ height: 140 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={PROGRESS_DATA}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={38}
                    outerRadius={56}
                    paddingAngle={2}
                  >
                    {PROGRESS_DATA.map((entry, i) => (
                      <Cell key={entry.name} fill={PROGRESS_COLORS[i]} stroke="none" />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend
                    iconType="circle"
                    iconSize={8}
                    formatter={(value) => <span style={{ fontSize: 12, color: MUTED }}>{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Module list — horizontal rows instead of a grid */}
        <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 16, fontWeight: 600, color: INK, marginBottom: 14 }}>
          Modules
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.key}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  background: "#FFFFFF",
                  border: `1px solid ${CARD_BORDER}`,
                  borderRadius: 12,
                  padding: "14px 18px",
                  cursor: "pointer",
                  textAlign: "left",
                  fontFamily: "inherit",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = SIGNAL)}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = CARD_BORDER)}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 9,
                    background: PAPER,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon size={17} color={SIGNAL} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: 14.5, color: INK }}>{mod.title}</div>
                  <div style={{ fontSize: 12.5, color: MUTED, marginTop: 1 }}>{mod.body}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}