import { useState, useEffect } from "react";
import { BookOpen, Video, ListChecks, TrendingUp, LogOut } from "lucide-react";

const INK = "#1E1B4B";
const INK_2 = "#322C6D";
const PAPER = "#F6F4FC";
const SIGNAL = "#7C6FF0";
const AMBER = "#5B8DEF";
const MUTED = "#8D8AB3";
const CARD_BORDER = "#E4E1F5";

const API_BASE = "http://localhost:5000/api";

// Quick action tiles for the modules from the project synopsis.
// "path" is just a label for now — wire these up once those pages exist.
const MODULES = [
  {
    key: "learn",
    icon: BookOpen,
    title: "Learn",
    body: "Structured lessons that build your sign vocabulary.",
  },
  {
    key: "practice",
    icon: Video,
    title: "Practice",
    body: "Real-time feedback on your signing via webcam.",
  },
  {
    key: "quiz",
    icon: ListChecks,
    title: "Quiz",
    body: "Test what you've learned so far.",
  },
  {
    key: "progress",
    icon: TrendingUp,
    title: "Progress",
    body: "Track streaks, accuracy, and signs learned.",
  },
];

// Placeholder numbers — replace once Progress Tracking is built and returns real data.
const STATS = [
  { label: "Signs learned", value: "0" },
  { label: "Day streak", value: "0" },
  { label: "Quiz average", value: "—" },
  { label: "Practice minutes", value: "0" },
];

export default function Dashboard({ onLogout }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Not logged in.");
      setLoading(false);
      return;
    }

    fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    })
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
    <div style={{ minHeight: "100vh", width: "100vw", background: PAPER, fontFamily: "Inter, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&display=swap');
        html, body, #root { margin: 0; padding: 0; width: 100%; max-width: none; }
        body { display: block !important; place-items: normal !important; }
      `}</style>

      {/* Top nav */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "18px 40px",
          borderBottom: `1px solid ${CARD_BORDER}`,
          background: "#FFFFFF",
        }}
      >
        <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 20, color: INK }}>
          SignVoice
        </div>
        <button
          onClick={handleLogout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "none",
            border: "none",
            cursor: "pointer",
            color: MUTED,
            fontSize: 14,
            fontFamily: "Inter, sans-serif",
          }}
        >
          <LogOut size={16} />
          Log out
        </button>
      </div>

      <div style={{ maxWidth: 960, margin: "0 auto", padding: "40px 24px" }}>
        {/* Greeting */}
        {loading ? (
          <p style={{ color: MUTED }}>Loading your dashboard...</p>
        ) : error ? (
          <p style={{ color: "#D14343" }}>{error}</p>
        ) : (
          <>
            <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 28, fontWeight: 700, color: INK, margin: "0 0 6px" }}>
              Welcome back, {user?.name?.split(" ")[0] || "there"}
            </h1>
            <p style={{ color: MUTED, fontSize: 15, margin: "0 0 32px" }}>
              Here's where you left off.
            </p>
          </>
        )}

        {/* Stats row */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 40 }}>
          {STATS.map((stat) => (
            <div
              key={stat.label}
              style={{
                background: "#FFFFFF",
                border: `1px solid ${CARD_BORDER}`,
                borderRadius: 14,
                padding: "20px 18px",
              }}
            >
              <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 26, fontWeight: 700, color: INK }}>
                {stat.value}
              </div>
              <div style={{ fontSize: 13, color: MUTED, marginTop: 4 }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Module quick actions */}
        <h2 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 18, fontWeight: 600, color: INK, marginBottom: 16 }}>
          Jump back in
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.key}
                style={{
                  display: "flex",
                  gap: 16,
                  alignItems: "flex-start",
                  textAlign: "left",
                  background: "#FFFFFF",
                  border: `1px solid ${CARD_BORDER}`,
                  borderRadius: 14,
                  padding: 20,
                  cursor: "pointer",
                  fontFamily: "inherit",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = SIGNAL)}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = CARD_BORDER)}
              >
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 10,
                    background: `linear-gradient(160deg, ${INK} 0%, ${INK_2} 100%)`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon size={18} color={PAPER} />
                </div>
                <div>
                  <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: 15, color: INK, marginBottom: 3 }}>
                    {mod.title}
                  </div>
                  <div style={{ fontSize: 13, color: MUTED, lineHeight: 1.5 }}>{mod.body}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}