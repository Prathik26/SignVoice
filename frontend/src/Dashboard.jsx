import { useState, useEffect } from "react";
import { ScanEye, Languages, ListChecks, TrendingUp, LayoutGrid, MessageSquare, X } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import Logo from "./Logo";
import AppSidebar from "./AppSidebar";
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
  const [lessons, setLessons] = useState([]);
  const [lessonProgress, setLessonProgress] = useState({});

  // Real numbers from the Learn module instead of the placeholders above
  const statCards = STATS.map((st) =>
    st.label === "Signs learned" ? { ...st, value: String(progressStats.signs_learned) } : st
  );
  // "Continue learning": first lesson that isn't finished yet
  const nextLesson = lessons.find((l) => !(lessonProgress[l.id] || {}).completed);
  const nextTotal = nextLesson ? (nextLesson.items || []).length : 0;
  const nextDone = nextLesson ? ((lessonProgress[nextLesson.id] || {}).completed_items || []).length : 0;
  const allDone = lessons.length > 0 && !nextLesson;
  const pct = progressStats.total_signs > 0 ? Math.round((progressStats.signs_learned / progressStats.total_signs) * 100) : 0;
  const started = progressStats.signs_learned > 0;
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
      .then((d) => {
        setProgressStats({ signs_learned: d.signs_learned || 0, total_signs: d.total_signs || 0 });
        setLessonProgress(d.progress || {});
      })
      .catch(() => {});
    fetch(`${API_BASE}/lessons`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((d) => setLessons(d.lessons || []))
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
        .dash-top { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; margin-bottom: 28px; }
        .dash-mods { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; }
        @media (max-width: 820px) { .dash-top { grid-template-columns: 1fr; } }
      `}</style>

      <AppSidebar
        current="dashboard"
        onNavigate={(key) => {
          if (key === "learn" && onNavigateLearn) onNavigateLearn();
          else if (key === "profile" && onNavigateProfile) onNavigateProfile();
        }}
        onLogout={handleLogout}
        onFeedback={() => setFeedbackOpen(true)}
      />

      {/* Main content */}
      <div style={{ flex: 1, minWidth: 0, padding: "44px 48px", maxWidth: 960, margin: "0 auto", textAlign: "left" }}>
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

        {!loading && !error && (
          <>
            {/* Big continue-learning card + stats stacked beside it */}
            <div className="dash-top">
              <div
                style={{
                  background: `linear-gradient(120deg, ${INK} 0%, ${INK_2} 100%)`,
                  borderRadius: 18,
                  padding: "28px 30px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "center",
                  minHeight: 220,
                }}
              >
                <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 20, color: PAPER, marginBottom: 8 }}>
                  {allDone ? "You're all caught up" : "Continue learning"}
                </div>
                <div style={{ fontSize: 13.5, color: MUTED, lineHeight: 1.5 }}>
                  {lessons.length === 0
                    ? "No lessons are available yet. Check back soon."
                    : allDone
                    ? "You've finished every lesson. Great work!"
                    : (
                      <>
                        Next up: <span style={{ color: PAPER, fontWeight: 600 }}>{nextLesson.title}</span>
                        {nextTotal > 0 ? ` — ${nextDone} of ${nextTotal} signs learned` : ""}
                      </>
                    )}
                </div>

                {progressStats.total_signs > 0 && (
                  <div style={{ marginTop: 22 }}>
                    <div style={{ height: 7, borderRadius: 4, background: "rgba(255,255,255,0.14)", overflow: "hidden" }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: SIGNAL, borderRadius: 4, transition: "width 0.4s" }} />
                    </div>
                    <div style={{ fontSize: 12, color: MUTED, marginTop: 7 }}>
                      {progressStats.signs_learned} of {progressStats.total_signs} signs learned ({pct}%)
                    </div>
                  </div>
                )}

                {lessons.length > 0 && !allDone && (
                  <button
                    onClick={() => onNavigateLearn && onNavigateLearn()}
                    style={{
                      alignSelf: "flex-start",
                      marginTop: 22,
                      background: SIGNAL,
                      color: PAPER,
                      border: "none",
                      borderRadius: 10,
                      padding: "10px 22px",
                      fontFamily: "'Playfair Display', serif",
                      fontWeight: 600,
                      fontSize: 14,
                      cursor: "pointer",
                    }}
                  >
                    {started ? "Continue" : "Start"}
                  </button>
                )}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {statCards.map((stat) => (
                  <div
                    key={stat.label}
                    style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", background: "#FFFFFF", border: `1px solid ${CARD_BORDER}`, borderRadius: 14, padding: "14px 18px", boxShadow: "0 1px 3px rgba(30,27,75,0.06)" }}
                  >
                    <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700, color: INK }}>{stat.value}</div>
                    <div style={{ fontSize: 12.5, color: MUTED, marginTop: 3 }}>{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Modules as cards */}
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, fontWeight: 600, color: INK, margin: "0 0 14px" }}>
              Modules
            </h2>
            <div className="dash-mods">
              {MODULES.map((mod) => {
                const Icon = mod.icon;
                const live = mod.key === "learn";
                const isHovered = live && hoveredModule === mod.key;
                return (
                  <div
                    key={mod.key}
                    role={live ? "button" : undefined}
                    tabIndex={live ? 0 : undefined}
                    onClick={() => live && onNavigateLearn && onNavigateLearn()}
                    onKeyDown={(e) => { if (live && e.key === "Enter" && onNavigateLearn) onNavigateLearn(); }}
                    onMouseEnter={() => live && setHoveredModule(mod.key)}
                    onMouseLeave={() => setHoveredModule(null)}
                    title={live ? undefined : "Coming soon"}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      background: "#FFFFFF",
                      border: `1px solid ${isHovered ? SIGNAL : CARD_BORDER}`,
                      borderRadius: 14,
                      padding: 16,
                      minHeight: 150,
                      boxSizing: "border-box",
                      cursor: live ? "pointer" : "default",
                      opacity: live ? 1 : 0.6,
                      transition: "border-color 0.15s, box-shadow 0.15s, transform 0.15s",
                      boxShadow: isHovered ? "0 10px 22px rgba(30,27,75,0.14)" : "0 1px 3px rgba(30,27,75,0.06)",
                      transform: isHovered ? "translateY(-3px)" : "translateY(0)",
                    }}
                  >
                    <div
                      style={{
                        width: 36, height: 36, borderRadius: 10, marginBottom: 12, flexShrink: 0,
                        background: isHovered ? SIGNAL : PAPER,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        transition: "background 0.15s",
                      }}
                    >
                      <Icon size={17} color={isHovered ? PAPER : SIGNAL} />
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                      <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 14.5, color: INK }}>{mod.title}</span>
                      {!live && (
                        <span style={{ fontSize: 10.5, fontWeight: 600, color: SIGNAL, background: "#EDEAFB", borderRadius: 999, padding: "2px 8px" }}>Soon</span>
                      )}
                    </div>
                    <div style={{ fontSize: 12.5, color: MUTED, lineHeight: 1.45, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {mod.body}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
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