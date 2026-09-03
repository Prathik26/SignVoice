import { useState } from "react";
import { Mail, Lock, ArrowRight } from "lucide-react";
import Logo from "./Logo";

const INK = "#1E1B4B";
const PAPER = "#F6F4FC";
const MUTED = "#8D8AB3";
const API_BASE = "http://localhost:5000/api";

function Field({ icon: Icon, type, placeholder, value, onChange }) {
  return (
    <div style={{ position: "relative", marginBottom: 16 }}>
      <Icon size={17} color={MUTED} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)" }} />
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        style={{
          width: "100%",
          boxSizing: "border-box",
          padding: "13px 14px 13px 42px",
          fontSize: 14,
          fontFamily: "Inter, sans-serif",
          border: "1px solid #DEDBF0",
          borderRadius: 10,
          outline: "none",
          background: "#FFFFFF",
          color: INK,
        }}
      />
    </div>
  );
}

export default function ForgotPassword({ onBackToLogin }) {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setError("");
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords don't match");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, new_password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }
      setSuccess(true);
    } catch {
      setError("Can't reach the server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", width: "100vw", display: "flex", alignItems: "center", justifyContent: "center", background: PAPER, fontFamily: "Inter, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=Inter:wght@400;500;600&display=swap');
        html, body, #root { margin: 0; padding: 0; width: 100%; max-width: none; }
        body { display: block !important; place-items: normal !important; }
      `}</style>

      <div
        style={{
          width: "100%",
          maxWidth: 380,
          background: "#FFFFFF",
          borderRadius: 18,
          padding: "36px 32px",
          boxShadow: "0 20px 48px rgba(30,27,75,0.14), 0 4px 12px rgba(30,27,75,0.08)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
          <Logo size={26} badge />
          <span style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 18, color: INK }}>SignVoice</span>
        </div>

        {success ? (
          <>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 600, color: INK, margin: "0 0 8px" }}>
              Password reset
            </h1>
            <p style={{ color: MUTED, fontSize: 14, lineHeight: 1.6, margin: "0 0 24px" }}>
              You can log in with your new password now.
            </p>
            <button
              onClick={onBackToLogin}
              style={{ width: "100%", padding: "12px 0", background: INK, color: PAPER, border: "none", borderRadius: 10, fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 14, cursor: "pointer" }}
            >
              Go to log in
            </button>
          </>
        ) : (
          <>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 600, color: INK, margin: "0 0 6px" }}>
              Reset your password
            </h1>
            <p style={{ color: MUTED, fontSize: 14, margin: "0 0 24px" }}>
              Enter your account email and choose a new password.
            </p>

            <form onSubmit={handleSubmit}>
              <Field icon={Mail} type="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />
              <Field icon={Lock} type="password" placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
              <Field icon={Lock} type="password" placeholder="Confirm new password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />

              {error && <p style={{ color: "#D14343", fontSize: 13, marginBottom: 14 }}>{error}</p>}

              <button
                type="submit"
                disabled={loading || !email || !newPassword || !confirmPassword}
                style={{
                  width: "100%", padding: "13px 0", background: INK, color: PAPER, border: "none", borderRadius: 10,
                  fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 15,
                  cursor: loading ? "default" : "pointer", opacity: loading || !email || !newPassword || !confirmPassword ? 0.7 : 1,
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                }}
              >
                {loading ? "Resetting..." : "Reset password"}
                {!loading && <ArrowRight size={16} />}
              </button>
            </form>

            <button
              onClick={onBackToLogin}
              style={{ display: "block", margin: "18px auto 0", background: "none", border: "none", color: MUTED, fontSize: 13, cursor: "pointer" }}
            >
              ← Back to log in
            </button>
          </>
        )}
      </div>
    </div>
  );
}