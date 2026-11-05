import { useState, useEffect } from "react";
import { ScanEye, Languages, ListChecks, TrendingUp, MessageSquare } from "lucide-react";
import Logo from "./Logo";
import LogoutIcon from "@/components/ui/logout-icon";
import LayoutDashboardIcon from "@/components/ui/layout-dashboard-icon";
import BookIcon from "@/components/ui/book-icon";
import UserIcon from "@/components/ui/user-icon";

const INK = "#1E1B4B";
const INK_2 = "#322C6D";
const PAPER = "#F6F4FC";
const MUTED = "#8D8AB3";
const API_BASE = "http://localhost:5000/api";

// enabled: false = module not built yet (nothing happens on click)
const NAV_ITEMS = [
  { key: "dashboard", icon: LayoutDashboardIcon, label: "Dashboard", enabled: true },
  { key: "learn", icon: BookIcon, label: "Learn", enabled: true },
  { key: "recognition", icon: ScanEye, label: "Recognition", enabled: false },
  { key: "translation", icon: Languages, label: "Translation", enabled: false },
  { key: "quiz", icon: ListChecks, label: "Quiz", enabled: false },
  { key: "progress", icon: TrendingUp, label: "Progress", enabled: true },
];

/**
 * Shared left sidebar used by Dashboard, Learn, Progress and Profile.
 * Props:
 *   current     - "dashboard" | "learn" | "progress" | "profile"
 *   onNavigate  - (key) => void
 *   onLogout    - () => void
 *   onFeedback  - optional; shows "Send feedback" when given
 */
export default function AppSidebar({ current, onNavigate, onLogout, onFeedback }) {
  const [name, setName] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    fetch(`${API_BASE}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setName((d.user?.name || "").split(" ")[0]))
      .catch(() => {});
  }, []);

  const logout = () => {
    localStorage.removeItem("token");
    if (onLogout) onLogout();
  };

  const baseBtn = {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "10px 12px",
    borderRadius: 10,
    border: "none",
    fontSize: 14,
    fontFamily: "Inter, sans-serif",
    cursor: "pointer",
    textAlign: "left",
    transition: "background 0.15s, color 0.15s",
  };

  const hoverOn = (e) => {
    e.currentTarget.style.background = "rgba(124,111,240,0.12)";
    e.currentTarget.style.color = PAPER;
  };
  const hoverOff = (e) => {
    e.currentTarget.style.background = "transparent";
    e.currentTarget.style.color = MUTED;
  };

  const profileActive = current === "profile";

  return (
    <div
      style={{
        width: 240,
        flexShrink: 0,
        height: "100vh",
        position: "sticky",
        top: 0,
        alignSelf: "flex-start",
        overflowY: "auto",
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
          const isActive = current === item.key;
          return (
            <button
              key={item.key}
              onClick={() => item.enabled && onNavigate && onNavigate(item.key)}
              style={{
                ...baseBtn,
                background: isActive ? "rgba(124,111,240,0.25)" : "transparent",
                color: isActive ? PAPER : MUTED,
                fontWeight: isActive ? 600 : 400,
              }}
              onMouseEnter={(e) => { if (!isActive) hoverOn(e); }}
              onMouseLeave={(e) => { if (!isActive) hoverOff(e); }}
            >
              <Icon size={17} />
              {item.label}
            </button>
          );
        })}
      </div>

      <button
        onClick={() => onNavigate && onNavigate("profile")}
        style={{
          ...baseBtn,
          gap: 10,
          marginBottom: 4,
          background: profileActive ? "rgba(124,111,240,0.25)" : "transparent",
          color: profileActive ? PAPER : MUTED,
          fontWeight: profileActive ? 600 : 400,
        }}
        onMouseEnter={(e) => { if (!profileActive) hoverOn(e); }}
        onMouseLeave={(e) => { if (!profileActive) hoverOff(e); }}
      >
        <UserIcon size={17} />
        {name || "Profile"}
      </button>

      {onFeedback && (
        <button
          onClick={onFeedback}
          style={{ ...baseBtn, gap: 10, marginBottom: 4, background: "transparent", color: MUTED }}
          onMouseEnter={hoverOn}
          onMouseLeave={hoverOff}
        >
          <MessageSquare size={17} />
          Send feedback
        </button>
      )}

      <button
        onClick={logout}
        style={{ ...baseBtn, background: "none", color: MUTED }}
        onMouseEnter={hoverOn}
        onMouseLeave={hoverOff}
      >
        <LogoutIcon size={17} color={MUTED} />
        Log out
      </button>
    </div>
  );
}