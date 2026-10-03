import { useState, useEffect } from "react";
import { MessageSquare, LogOut, User, Menu, X } from "lucide-react";
import Logo from "./Logo";

const INK = "#1E1B4B";
const PAPER = "#F6F4FC";
const SIGNAL = "#7C6FF0";
const MUTED = "#8D8AB3";
const LAV = "#EDEAFB";
const CARD_BORDER = "#E4E1F5";
const API_BASE = "http://localhost:5000/api";

// enabled: false = module not built yet (shown dimmed, not clickable)
const TABS = [
  { key: "dashboard", label: "Dashboard", enabled: true },
  { key: "learn", label: "Learn", enabled: true },
  { key: "recognition", label: "Recognition", enabled: false },
  { key: "translation", label: "Translation", enabled: false },
  { key: "quiz", label: "Quiz", enabled: false },
  { key: "progress", label: "Progress", enabled: false },
];

/**
 * Shared top navigation bar (pill tabs).
 * Props:
 *   current     - "dashboard" | "learn" | "profile"
 *   onNavigate  - (key) => void   (App.jsx passes setView)
 *   onLogout    - () => void
 *   onFeedback  - optional; shows the feedback button when given
 */
export default function AppNav({ current, onNavigate, onLogout, onFeedback }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    fetch(`${API_BASE}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setName((d.user?.name || "").split(" ")[0]))
      .catch(() => {});
  }, []);

  const go = (key) => {
    setOpen(false);
    if (onNavigate) onNavigate(key);
  };

  const logout = () => {
    localStorage.removeItem("token");
    if (onLogout) onLogout();
  };

  return (
    <>
      <style>{`
        .an-bar { position: sticky; top: 0; z-index: 50; display: flex; align-items: center; gap: 24px;
          padding: 0 40px; height: 64px; background: #FFFFFF; border-bottom: 1px solid ${CARD_BORDER};
          box-sizing: border-box; width: 100%; font-family: Inter, sans-serif; }
        .an-brand { display: flex; align-items: center; gap: 10px; background: none; border: none; padding: 0; cursor: pointer;
          font-family: 'Playfair Display', serif; font-weight: 700; font-size: 20px; color: ${INK}; white-space: nowrap; }
        .an-tabs { display: flex; gap: 2px; background: ${LAV}; border-radius: 999px; padding: 4px; }
        .an-tab { border: none; background: transparent; color: ${MUTED}; font: 500 13.5px Inter, sans-serif;
          padding: 7px 16px; border-radius: 999px; cursor: pointer; white-space: nowrap; transition: background .15s, color .15s; }
        .an-tab:hover:not(.on):not(.off) { background: rgba(124,111,240,0.14); color: ${INK}; }
        .an-tab.on { background: ${INK}; color: ${PAPER}; font-weight: 600; }
        .an-tab.off { opacity: .5; cursor: default; }
        .an-right { margin-left: auto; display: flex; align-items: center; gap: 6px; }
        .an-btn { display: flex; align-items: center; gap: 7px; border: none; background: transparent; color: ${MUTED};
          font: 500 13.5px Inter, sans-serif; padding: 8px 12px; border-radius: 10px; cursor: pointer; white-space: nowrap; }
        .an-btn:hover { background: ${LAV}; color: ${INK}; }
        .an-btn.on { background: ${LAV}; color: ${INK}; font-weight: 600; }
        .an-burger { display: none; }
        .an-menu { position: sticky; top: 64px; z-index: 49; background: #FFFFFF; border-bottom: 1px solid ${CARD_BORDER};
          padding: 10px 20px 16px; display: flex; flex-direction: column; gap: 4px; font-family: Inter, sans-serif; }
        .an-menu .an-tab { text-align: left; border-radius: 10px; padding: 11px 14px; font-size: 14.5px; }
        .an-sep { height: 1px; background: ${CARD_BORDER}; margin: 8px 0; }
        @media (max-width: 1100px) {
          .an-bar { padding: 0 20px; gap: 12px; }
          .an-tabs, .an-label { display: none; }
          .an-burger { display: flex; }
        }
      `}</style>

      <header className="an-bar">
        <button className="an-brand" onClick={() => go("dashboard")}>
          <Logo size={34} badge />
          SignVoice
        </button>

        <nav className="an-tabs" aria-label="Main">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={`an-tab${current === t.key ? " on" : ""}${t.enabled ? "" : " off"}`}
              onClick={() => t.enabled && go(t.key)}
              title={t.enabled ? undefined : "Coming soon"}
              aria-disabled={!t.enabled}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="an-right">
          {onFeedback && (
            <button className="an-btn" onClick={onFeedback} title="Send feedback">
              <MessageSquare size={17} />
              <span className="an-label">Feedback</span>
            </button>
          )}
          <button className={`an-btn${current === "profile" ? " on" : ""}`} onClick={() => go("profile")}>
            <User size={17} />
            <span className="an-label">{name || "Profile"}</span>
          </button>
          <button className="an-btn" onClick={logout}>
            <LogOut size={17} />
            <span className="an-label">Log out</span>
          </button>
          <button className="an-btn an-burger" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {open && (
        <div className="an-menu">
          {TABS.map((t) => (
            <button
              key={t.key}
              className={`an-tab${current === t.key ? " on" : ""}${t.enabled ? "" : " off"}`}
              onClick={() => t.enabled && go(t.key)}
            >
              {t.label}{t.enabled ? "" : " (soon)"}
            </button>
          ))}
          <div className="an-sep" />
          <button className={`an-tab${current === "profile" ? " on" : ""}`} onClick={() => go("profile")}>
            Profile
          </button>
          {onFeedback && (
            <button className="an-tab" onClick={() => { setOpen(false); onFeedback(); }}>
              Send feedback
            </button>
          )}
          <button className="an-tab" onClick={logout}>Log out</button>
        </div>
      )}
    </>
  );
}