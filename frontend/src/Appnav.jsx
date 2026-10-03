import { useState } from "react";
import {
  LayoutDashboard, BookOpen, ScanEye, Languages, ListChecks, TrendingUp,
  User, MessageSquare, LogOut, Menu, X,
} from "lucide-react";
import Logo from "./Logo";

const INK = "#1E1B4B";
const PAPER = "#F6F4FC";
const MUTED = "#8D8AB3";
const CARD_BORDER = "#E4E1F5";

// ready: false  ->  shown greyed out with a "Soon" tooltip. Flip to true (or delete the line) as each page is built.
const ITEMS = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard, ready: true },
  { key: "learn", label: "Learn", icon: BookOpen, ready: true },
  { key: "recognition", label: "Recognition", icon: ScanEye, ready: false },
  { key: "translation", label: "Translation", icon: Languages, ready: false },
  { key: "quiz", label: "Quiz", icon: ListChecks, ready: false },
  { key: "progress", label: "Progress", icon: TrendingUp, ready: false },
];

/**
 * Shared top navigation bar (pill tabs).
 *   current     "dashboard" | "learn" | "profile"
 *   onNavigate  (key) => void
 *   onLogout    () => void
 *   userName    first name shown on the profile button (optional)
 *   onFeedback  () => void — shows a feedback button when provided (optional)
 */
export default function AppNav({ current, onNavigate, onLogout, userName, onFeedback }) {
  const [open, setOpen] = useState(false);
  const go = (key) => {
    setOpen(false);
    if (onNavigate) onNavigate(key);
  };
  const profileLabel = userName || "Profile";

  return (
    <div className="an-wrap">
      <style>{`
        .an-wrap { position: sticky; top: 0; z-index: 50; background: #FFFFFF; border-bottom: 1px solid ${CARD_BORDER}; font-family: Inter, sans-serif; }
        .an-bar { display: flex; align-items: center; gap: 18px; height: 64px; padding: 0 28px; box-sizing: border-box; }
        .an-brand { display: flex; align-items: center; gap: 10px; background: none; border: none; padding: 0; cursor: pointer; font-family: 'Playfair Display', serif; font-weight: 700; font-size: 20px; color: ${INK}; white-space: nowrap; }
        .an-track { display: flex; gap: 2px; background: #EDEAFB; border-radius: 999px; padding: 4px; }
        .an-pill { display: flex; align-items: center; gap: 7px; border: none; background: transparent; color: ${MUTED}; border-radius: 999px; padding: 7px 14px; font: 500 13.5px Inter, sans-serif; cursor: pointer; white-space: nowrap; transition: background 0.15s, color 0.15s; }
        .an-pill:hover:not(:disabled):not(.on) { background: rgba(124,111,240,0.16); color: ${INK}; }
        .an-pill.on { background: ${INK}; color: ${PAPER}; }
        .an-pill:disabled { opacity: 0.5; cursor: not-allowed; }
        .an-spacer { flex: 1; }
        .an-right { display: flex; align-items: center; gap: 4px; }
        .an-link { display: flex; align-items: center; gap: 7px; border: none; background: none; color: ${MUTED}; font: 500 13.5px Inter, sans-serif; padding: 8px 10px; border-radius: 10px; cursor: pointer; white-space: nowrap; }
        .an-link:hover { color: ${INK}; background: #F3F1FB; }
        .an-link.on { color: ${INK}; background: #EDEAFB; }
        .an-burger { display: none; align-items: center; justify-content: center; width: 40px; height: 40px; border: 1px solid ${CARD_BORDER}; background: #fff; border-radius: 10px; color: ${INK}; cursor: pointer; }
        .an-panel { display: none; flex-direction: column; gap: 2px; padding: 8px 16px 14px; border-top: 1px solid ${CARD_BORDER}; background: #fff; }
        .an-panel .an-pill, .an-panel .an-link { width: 100%; border-radius: 10px; padding: 11px 12px; }
        @media (max-width: 980px) {
          .an-track, .an-right { display: none; }
          .an-burger { display: flex; }
          .an-panel { display: flex; }
          .an-bar { padding: 0 16px; }
        }
      `}</style>

      <div className="an-bar">
        <button className="an-brand" onClick={() => go("dashboard")}>
          <Logo size={34} badge />
          SignVoice
        </button>

        <div className="an-track">
          {ITEMS.map((it) => {
            const Icon = it.icon;
            return (
              <button
                key={it.key}
                className={`an-pill${current === it.key ? " on" : ""}`}
                disabled={!it.ready}
                title={it.ready ? undefined : "Coming soon"}
                onClick={() => go(it.key)}
              >
                <Icon size={15} />
                {it.label}
              </button>
            );
          })}
        </div>

        <div className="an-spacer" />

        <div className="an-right">
          {onFeedback && (
            <button className="an-link" onClick={onFeedback} title="Send feedback">
              <MessageSquare size={16} />
              Feedback
            </button>
          )}
          <button className={`an-link${current === "profile" ? " on" : ""}`} onClick={() => go("profile")}>
            <User size={16} />
            {profileLabel}
          </button>
          <button className="an-link" onClick={onLogout}>
            <LogOut size={16} />
            Log out
          </button>
        </div>

        <button className="an-burger" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <div className="an-panel">
          {ITEMS.map((it) => {
            const Icon = it.icon;
            return (
              <button
                key={it.key}
                className={`an-pill${current === it.key ? " on" : ""}`}
                disabled={!it.ready}
                onClick={() => go(it.key)}
                style={{ justifyContent: "flex-start" }}
              >
                <Icon size={16} />
                {it.label}
                {!it.ready && <span style={{ marginLeft: "auto", fontSize: 11 }}>Soon</span>}
              </button>
            );
          })}
          <button className={`an-link${current === "profile" ? " on" : ""}`} onClick={() => go("profile")}>
            <User size={16} />
            {profileLabel}
          </button>
          {onFeedback && (
            <button className="an-link" onClick={() => { setOpen(false); onFeedback(); }}>
              <MessageSquare size={16} />
              Send feedback
            </button>
          )}
          <button className="an-link" onClick={onLogout}>
            <LogOut size={16} />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}