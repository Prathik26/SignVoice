import { useState, useEffect } from "react";
import { BookOpen, ScanEye, Languages, ListChecks, TrendingUp, LogOut, LayoutGrid, User as UserIcon } from "lucide-react";
import Logo from "./Logo";

const INK = "#1E1B4B";
const INK_2 = "#322C6D";
const PAPER = "#F6F4FC";
const SIGNAL = "#7C6FF0";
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

function Field({ label, value, onChange, type = "text" }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: 12.5, color: MUTED, marginBottom: 6 }}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={onChange}
        style={{
          width: "100%",
          boxSizing: "border-box",
          padding: "11px 14px",
          fontSize: 14,
          fontFamily: "Inter, sans-serif",
          border: `1px solid ${CARD_BORDER}`,
          borderRadius: 10,
          outline: "none",
          background: "#FFFFFF",
          color: INK,
        }}
        onFocus={(e) => (e.target.style.borderColor = SIGNAL)}
        onBlur={(e) => (e.target.style.borderColor = CARD_BORDER)}
      />
    </div>
  );
}

export default function Profile({ onNavigateDashboard, onLogout }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [profileMsg, setProfileMsg] = useState({ type: "", text: "" });
  const [profileSaving, setProfileSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwMsg, setPwMsg] = useState({ type: "", text: "" });
  const [pwSaving, setPwSaving] = useState(false);

  const token = localStorage.getItem("token");
  const authHeaders = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    fetch(`${API_BASE}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        setUser(data.user);
        setName(data.user.name);
        setEmail(data.user.email);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    if (onLogout) onLogout();
  };

  const saveProfile = async () => {
    setProfileMsg({ type: "", text: "" });
    setProfileSaving(true);
    try {
      const res = await fetch(`${API_BASE}/auth/me`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({ name, email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setProfileMsg({ type: "error", text: data.error || "Couldn't save changes." });
        return;
      }
      setUser(data.user);
      setProfileMsg({ type: "success", text: "Profile updated." });
    } catch {
      setProfileMsg({ type: "error", text: "Can't reach the server." });
    } finally {
      setProfileSaving(false);
    }
  };

  const savePassword = async () => {
    setPwMsg({ type: "", text: "" });
    if (newPassword !== confirmPassword) {
      setPwMsg({ type: "error", text: "New passwords don't match." });
      return;
    }
    setPwSaving(true);
    try {
      const res = await fetch(`${API_BASE}/auth/password`, {
        method: "PUT",
        headers: authHeaders,
        body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwMsg({ type: "error", text: data.error || "Couldn't update password." });
        return;
      }
      setPwMsg({ type: "success", text: "Password updated." });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setPwMsg({ type: "error", text: "Can't reach the server." });
    } finally {
      setPwSaving(false);
    }
  };

  const initial = (user?.name || "?").trim().charAt(0).toUpperCase();

  return (
    <div style={{ minHeight: "100vh", width: "100vw", display: "flex", background: PAPER, fontFamily: "Inter, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=Inter:wght@400;500;600&display=swap');
        html, body, #root { margin: 0; padding: 0; width: 100%; max-width: none; }
        body { display: block !important; place-items: normal !important; }
      `}</style>

      {/* Sidebar (same as Dashboard) */}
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
            return (
              <button
                key={item.key}
                onClick={item.key === "dashboard" ? onNavigateDashboard : undefined}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "10px 12px",
                  borderRadius: 10,
                  border: "none",
                  background: "transparent",
                  color: MUTED,
                  fontSize: 14,
                  fontFamily: "Inter, sans-serif",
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

        {/* Active profile row */}
        <button
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 12px",
            borderRadius: 10,
            border: "none",
            background: "rgba(124,111,240,0.25)",
            color: PAPER,
            fontSize: 14,
            fontWeight: 600,
            fontFamily: "Inter, sans-serif",
            cursor: "default",
            textAlign: "left",
            marginBottom: 4,
          }}
        >
          <UserIcon size={17} />
          Profile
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
          <LogOut size={17} />
          Log out
        </button>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, padding: "44px 48px", maxWidth: 900 }}>
        {loading ? (
          <p style={{ color: MUTED }}>Loading...</p>
        ) : (
          <>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, fontWeight: 700, color: INK, margin: "0 0 28px" }}>
              Profile
            </h1>

            {/* Avatar + identity */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                marginBottom: 24,
                background: "#FFFFFF",
                border: `1px solid ${CARD_BORDER}`,
                borderRadius: 14,
                padding: "18px 20px",
                boxShadow: "0 8px 24px rgba(30,27,75,0.08)",
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: "50%",
                  background: `linear-gradient(160deg, ${INK} 0%, ${INK_2} 100%)`,
                  color: PAPER,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 700,
                  fontSize: 22,
                  flexShrink: 0,
                  boxShadow: "0 4px 12px rgba(30,27,75,0.25)",
                }}
              >
                {initial}
              </div>
              <div>
                <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 17, color: INK }}>{user?.name}</div>
                <div style={{ fontSize: 13, color: MUTED }}>{user?.email}</div>
              </div>
            </div>

            <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
              {/* Edit profile */}
              <div style={{ flex: 1, background: "#FFFFFF", border: `1px solid ${CARD_BORDER}`, borderRadius: 14, padding: 24, boxShadow: "0 8px 24px rgba(30,27,75,0.08)" }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 15, color: INK, marginBottom: 16 }}>
                  Account details
                </div>
                <Field label="Name" value={name} onChange={(e) => setName(e.target.value)} />
                <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />

                {profileMsg.text && (
                  <p style={{ fontSize: 13, color: profileMsg.type === "error" ? "#D14343" : "#2E9E5B", marginBottom: 12 }}>
                    {profileMsg.text}
                  </p>
                )}

                <button
                  onClick={saveProfile}
                  disabled={profileSaving}
                  style={{
                    background: INK,
                    color: PAPER,
                    border: "none",
                    borderRadius: 10,
                    padding: "10px 22px",
                    fontFamily: "'Playfair Display', serif",
                    fontWeight: 600,
                    fontSize: 14,
                    cursor: profileSaving ? "default" : "pointer",
                    opacity: profileSaving ? 0.7 : 1,
                  }}
                >
                  {profileSaving ? "Saving..." : "Save changes"}
                </button>
              </div>

              {/* Change password */}
              <div style={{ flex: 1, background: "#FFFFFF", border: `1px solid ${CARD_BORDER}`, borderRadius: 14, padding: 24, boxShadow: "0 8px 24px rgba(30,27,75,0.08)" }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 15, color: INK, marginBottom: 16 }}>
                  Change password
                </div>
                <Field label="Current password" type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
                <Field label="New password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                <Field label="Confirm new password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />

                {pwMsg.text && (
                  <p style={{ fontSize: 13, color: pwMsg.type === "error" ? "#D14343" : "#2E9E5B", marginBottom: 12 }}>
                    {pwMsg.text}
                  </p>
                )}

                <button
                  onClick={savePassword}
                  disabled={pwSaving}
                  style={{
                    background: SIGNAL,
                    color: PAPER,
                    border: "none",
                    borderRadius: 10,
                    padding: "10px 22px",
                    fontFamily: "'Playfair Display', serif",
                    fontWeight: 600,
                    fontSize: 14,
                    cursor: pwSaving ? "default" : "pointer",
                    opacity: pwSaving ? 0.7 : 1,
                  }}
                >
                  {pwSaving ? "Updating..." : "Update password"}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}