import { useState, useEffect } from "react";
import { BookOpen, ArrowLeft, LogOut } from "lucide-react";
import Logo from "./Logo";

const INK = "#1E1B4B";
const INK_2 = "#322C6D";
const PAPER = "#F6F4FC";
const SIGNAL = "#7C6FF0";
const MUTED = "#8D8AB3";
const CARD_BORDER = "#E4E1F5";
const API_BASE = "http://localhost:5000/api";

export default function Learn({ onBack, onLogout }) {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const token = localStorage.getItem("token");

  useEffect(() => {
    fetch(`${API_BASE}/lessons`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => setLessons(data.lessons || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ minHeight: "100vh", width: "100vw", background: PAPER, fontFamily: "Inter, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=Inter:wght@400;500;600&display=swap');
        html, body, #root { margin: 0; padding: 0; width: 100%; max-width: none; }
        body { display: block !important; place-items: normal !important; }
      `}</style>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 40px", borderBottom: `1px solid ${CARD_BORDER}`, background: "#FFFFFF" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 20, color: INK }}>
          <Logo size={30} badge />
          SignVoice
        </div>
        <button
          onClick={onLogout}
          style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", color: MUTED, fontSize: 14 }}
        >
          <LogOut size={16} />
          Log out
        </button>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "36px 24px" }}>
        <button
          onClick={selected ? () => setSelected(null) : onBack}
          style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: MUTED, fontSize: 13, cursor: "pointer", marginBottom: 20, padding: 0 }}
        >
          <ArrowLeft size={15} />
          {selected ? "Back to lessons" : "Back to dashboard"}
        </button>

        {loading ? (
          <p style={{ color: MUTED }}>Loading...</p>
        ) : selected ? (
          <LessonDetail lesson={selected} />
        ) : (
          <>
            <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, fontWeight: 700, color: INK, margin: "0 0 24px" }}>
              Learn
            </h1>

            {lessons.length === 0 ? (
              <div style={{ background: "#FFFFFF", border: `1px dashed ${CARD_BORDER}`, borderRadius: 14, padding: "40px 20px", textAlign: "center" }}>
                <div style={{ width: 44, height: 44, borderRadius: "50%", background: "#F1EEFB", margin: "0 auto 12px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <BookOpen size={20} color={SIGNAL} />
                </div>
                <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 15, color: INK, marginBottom: 4 }}>No lessons yet</div>
                <div style={{ fontSize: 13, color: MUTED }}>Check back soon — lessons are on the way.</div>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 16 }}>
                {lessons.map((lesson) => (
                  <button
                    key={lesson.id}
                    onClick={() => setSelected(lesson)}
                    style={{
                      textAlign: "left",
                      background: "#FFFFFF",
                      border: `1px solid ${CARD_BORDER}`,
                      borderRadius: 14,
                      overflow: "hidden",
                      cursor: "pointer",
                      boxShadow: "0 1px 3px rgba(30,27,75,0.06)",
                      transition: "box-shadow 0.2s, transform 0.2s, border-color 0.2s",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = "0 12px 24px rgba(30,27,75,0.14)";
                      e.currentTarget.style.transform = "translateY(-3px)";
                      e.currentTarget.style.borderColor = SIGNAL;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = "0 1px 3px rgba(30,27,75,0.06)";
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.borderColor = CARD_BORDER;
                    }}
                  >
                    {lesson.image_url ? (
                      <img src={lesson.image_url} alt="" style={{ width: "100%", height: 120, objectFit: "cover", display: "block" }} />
                    ) : (
                      <div style={{ width: "100%", height: 120, background: `linear-gradient(160deg, ${INK} 0%, ${INK_2} 100%)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                        <BookOpen size={28} color={PAPER} />
                      </div>
                    )}
                    <div style={{ padding: "14px 16px" }}>
                      <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 15, color: INK, marginBottom: 4 }}>
                        {lesson.title}
                      </div>
                      <div style={{ fontSize: 13, color: MUTED, lineHeight: 1.4 }}>{lesson.description}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function LessonDetail({ lesson }) {
  const items = lesson.items || [];
  return (
    <div style={{ background: "#FFFFFF", border: `1px solid ${CARD_BORDER}`, borderRadius: 16, overflow: "hidden", boxShadow: "0 8px 24px rgba(30,27,75,0.06)" }}>
      {lesson.image_url && (
        <img src={lesson.image_url} alt="" style={{ width: "100%", maxHeight: 320, objectFit: "cover", display: "block" }} />
      )}
      <div style={{ padding: "28px 32px" }}>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, fontWeight: 700, color: INK, margin: "0 0 8px" }}>
          {lesson.title}
        </h1>
        {lesson.description && (
          <p style={{ color: MUTED, fontSize: 15, margin: "0 0 24px" }}>{lesson.description}</p>
        )}
        {lesson.content && (
          <div style={{ fontSize: 15, color: INK, lineHeight: 1.7, whiteSpace: "pre-wrap", marginBottom: items.length ? 28 : 0 }}>
            {lesson.content}
          </div>
        )}

        {items.length > 0 && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 14 }}>
            {items.map((item, i) => (
              <div key={i} style={{ border: `1px solid ${CARD_BORDER}`, borderRadius: 12, overflow: "hidden", textAlign: "center" }}>
                {item.image_url && (
                  <img src={item.image_url} alt={item.label} style={{ width: "100%", height: 110, objectFit: "cover", display: "block" }} />
                )}
                <div style={{ padding: "10px 8px" }}>
                  <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 18, color: INK }}>{item.label}</div>
                  {item.note && <div style={{ fontSize: 11.5, color: MUTED, marginTop: 2 }}>{item.note}</div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}