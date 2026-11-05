import { useState, useEffect } from "react";
import AppSidebar from "./AppSidebar";

const INK = "#1E1B4B";
const PAPER = "#F6F4FC";
const SIGNAL = "#7C6FF0";
const MUTED = "#8D8AB3";
const TRACK = "#EAE7F7";
const CARD_BORDER = "#E4E1F5";
const API_BASE = "http://localhost:5000/api";

const card = {
  background: "#FFFFFF",
  border: `1px solid ${CARD_BORDER}`,
  borderRadius: 14,
  padding: "18px 20px",
  boxShadow: "0 1px 3px rgba(30,27,75,0.06)",
};

const h3 = { fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 15, color: INK, margin: "0 0 14px" };

function Ring({ percent }) {
  const r = 52;
  const circ = 2 * Math.PI * r;
  return (
    <svg width="132" height="132" viewBox="0 0 132 132" style={{ flexShrink: 0 }}>
      <circle cx="66" cy="66" r={r} fill="none" stroke={TRACK} strokeWidth="13" />
      <circle
        cx="66"
        cy="66"
        r={r}
        fill="none"
        stroke={SIGNAL}
        strokeWidth="13"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={circ - (circ * percent) / 100}
        transform="rotate(-90 66 66)"
        style={{ transition: "stroke-dashoffset 0.6s ease" }}
      />
      <text x="66" y="73" textAnchor="middle" fontSize="26" fontWeight="700" fill={INK} fontFamily="'Playfair Display', serif">
        {percent}%
      </text>
    </svg>
  );
}

function Stat({ label, value }) {
  return (
    <div style={{ ...card, flex: 1, minWidth: 110, padding: "14px 16px" }}>
      <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700, color: INK }}>{value}</div>
      <div style={{ fontSize: 12.5, color: MUTED, marginTop: 3 }}>{label}</div>
    </div>
  );
}

const weekday = (iso) => new Date(iso + "T00:00:00").toLocaleDateString(undefined, { weekday: "short" });

const timeAgo = (iso) => {
  const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins} min ago`;
  if (mins < 1440) return `${Math.round(mins / 60)} h ago`;
  return `${Math.round(mins / 1440)} d ago`;
};

export default function ProgressPage({ onNavigate, onLogout }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("Not logged in.");
      return;
    }
    const tz = -new Date().getTimezoneOffset();
    fetch(`${API_BASE}/progress?tz=${tz}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setData)
      .catch(() => setError("Couldn't load your progress. Try again in a moment."));
  }, []);

  const maxDay = data ? Math.max(1, ...data.last_7_days.map((d) => d.count)) : 1;

  return (
    <div style={{ minHeight: "100vh", width: "100vw", display: "flex", background: PAPER, fontFamily: "Inter, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=Inter:wght@400;500;600&display=swap');
        html, body, #root { margin: 0; padding: 0; width: 100%; max-width: none; }
        body { display: block !important; place-items: normal !important; }
      `}</style>

      <AppSidebar current="progress" onNavigate={onNavigate} onLogout={onLogout} />

      <div style={{ flex: 1, minWidth: 0, padding: "44px 48px", maxWidth: 900, margin: "0 auto" }}>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, fontWeight: 700, color: INK, margin: "0 0 4px" }}>
          Your progress
        </h1>

        {error ? (
          <p style={{ color: "#D14343" }}>{error}</p>
        ) : !data ? (
          <p style={{ color: MUTED }}>Loading your progress...</p>
        ) : (
          <>
            <p style={{ color: MUTED, fontSize: 14, margin: "0 0 28px" }}>
              {data.signs_learned} of {data.total_signs} signs learned
              {data.next_lesson ? ` · next up: ${data.next_lesson}` : ""}
            </p>

            {/* overview */}
            <div style={{ ...card, display: "flex", alignItems: "center", gap: 24, flexWrap: "wrap", marginBottom: 28 }}>
              <Ring percent={data.percent} />
              <div style={{ display: "flex", gap: 12, flex: 1, flexWrap: "wrap" }}>
                <Stat label="Signs learned" value={data.signs_learned} />
                <Stat label="Lessons completed" value={`${data.lessons_completed}/${data.lessons.length}`} />
                <Stat label="Day streak" value={data.streak} />
                <Stat label="Quiz average" value={data.quiz_average == null ? "—" : `${data.quiz_average}%`} />
              </div>
            </div>

            {/* lessons */}
            <h2 style={{ ...h3, fontSize: 16 }}>Lessons</h2>
            <div style={{ display: "grid", gap: 10, marginBottom: 28 }}>
              {data.lessons.length === 0 && <p style={{ color: MUTED, fontSize: 14 }}>No lessons available yet.</p>}
              {data.lessons.map((l) => (
                <div key={l.id} style={{ ...card, padding: "14px 18px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 14 }}>
                    <span style={{ fontWeight: 600, color: INK }}>{l.title}</span>
                    <span style={{ color: l.complete ? SIGNAL : MUTED, fontWeight: l.complete ? 600 : 400 }}>
                      {l.complete ? "Completed ✓" : `${l.learned}/${l.total}`}
                    </span>
                  </div>
                  <div style={{ background: TRACK, borderRadius: 999, height: 8, overflow: "hidden" }}>
                    <div
                      style={{
                        width: `${l.total ? (l.learned / l.total) * 100 : 0}%`,
                        height: "100%",
                        background: SIGNAL,
                        borderRadius: 999,
                        transition: "width 0.5s ease",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
              {/* last 7 days */}
              <div style={{ ...card, flex: 2, minWidth: 260 }}>
                <h3 style={h3}>Last 7 days</h3>
                <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 110 }}>
                  {data.last_7_days.map((d) => (
                    <div key={d.date} style={{ flex: 1, textAlign: "center" }}>
                      <div
                        title={`${d.count} learned`}
                        style={{
                          height: Math.max(4, (d.count / maxDay) * 80),
                          background: d.count ? SIGNAL : TRACK,
                          borderRadius: 6,
                          transition: "height 0.4s ease",
                        }}
                      />
                      <div style={{ fontSize: 11, color: MUTED, marginTop: 6 }}>{weekday(d.date)}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* recent */}
              <div style={{ ...card, flex: 1.4, minWidth: 220 }}>
                <h3 style={h3}>Recently learned</h3>
                {data.recent.length === 0 ? (
                  <p style={{ color: MUTED, fontSize: 13.5, margin: 0 }}>
                    Nothing yet. Open Learn and mark a sign as learned.
                  </p>
                ) : (
                  data.recent.map((r, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 13.5 }}>
                      <span style={{ color: INK }}>{r.label}</span>
                      <span style={{ color: MUTED }}>{timeAgo(r.learned_at)}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}