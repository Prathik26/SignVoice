import { useState, useEffect } from "react";
import { BookOpen, ArrowLeft } from "lucide-react";
import AppSidebar from "./AppSidebar";

const INK = "#1E1B4B";
const INK_2 = "#322C6D";
const PAPER = "#F6F4FC";
const SIGNAL = "#7C6FF0";
const MUTED = "#8D8AB3";
const CARD_BORDER = "#E4E1F5";
const API_BASE = "http://localhost:5000/api";
// Turns a stored GridFS id into a loadable image URL.
const imageSrc = (id) => (id ? `${API_BASE}/images/${id}` : "");

export default function Learn({ onBack, onLogout, onNavigate }) {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [progress, setProgress] = useState({}); // { lessonId: { completed_items: [itemId], completed } }
  const token = localStorage.getItem("token");
  const authHeaders = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/lessons`, { headers: authHeaders }).then((r) => r.json()),
      fetch(`${API_BASE}/progress`, { headers: authHeaders }).then((r) => r.json()).catch(() => ({})),
    ])
      .then(([l, p]) => {
        setLessons(l.lessons || []);
        setProgress(p.progress || {});
      })
      .finally(() => setLoading(false));
  }, []);

  const toggleLesson = (lessonId, learned) => {
    // for lessons with no signs inside: the whole lesson is the thing you learn
    setProgress((prev) => ({ ...prev, [lessonId]: { completed_items: [], completed: learned } }));
    fetch(`${API_BASE}/progress/lessons/${lessonId}`, {
      method: "PUT",
      headers: { ...authHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ learned }),
    })
      .then((r) => r.json())
      .then((p) => p.progress && setProgress(p.progress))
      .catch(() => { });
  };

  const toggleItem = (lessonId, itemId, learned) => {
    // update the screen immediately, then sync with the server's answer
    setProgress((prev) => {
      const cur = prev[lessonId] || { completed_items: [], completed: false };
      const set = new Set(cur.completed_items);
      if (learned) set.add(itemId);
      else set.delete(itemId);
      return { ...prev, [lessonId]: { ...cur, completed_items: [...set] } };
    });
    fetch(`${API_BASE}/progress/lessons/${lessonId}/items/${itemId}`, {
      method: "PUT",
      headers: { ...authHeaders, "Content-Type": "application/json" },
      body: JSON.stringify({ learned }),
    })
      .then((r) => r.json())
      .then((p) => p.progress && setProgress(p.progress))
      .catch(() => { });
  };

  return (
    <div style={{ minHeight: "100vh", width: "100vw", display: "flex", background: PAPER, fontFamily: "Inter, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=Inter:wght@400;500;600&display=swap');
        html, body, #root { margin: 0; padding: 0; width: 100%; max-width: none; }
        body { display: block !important; place-items: normal !important; }
      `}</style>

      <AppSidebar
        current="learn"
        onNavigate={(key) => {
          if (key === "dashboard" && onBack) onBack();
          else if (key !== "learn" && onNavigate) onNavigate(key);
        }}
        onLogout={onLogout}
      />

      <div style={{ flex: 1, minWidth: 0, maxWidth: 900, margin: "0 auto", padding: "28px 24px" }}>

        {loading ? (
          <p style={{ color: MUTED }}>Loading...</p>
        ) : selected ? (
          <LessonDetail
            lesson={selected}
            onBack={() => setSelected(null)}
            done={(progress[selected.id] || {}).completed_items || []}
            onToggle={(itemId, learned) => toggleItem(selected.id, itemId, learned)}
            lessonDone={!!(progress[selected.id] || {}).completed}
            onToggleLesson={(learned) => toggleLesson(selected.id, learned)}
          />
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
                      // a <button> centers its content vertically by default, which leaves a white band
                      // above the cover when the grid row is taller than this card. Pin content to the top.
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "flex-start",
                      alignItems: "stretch",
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
                    <LessonCover lesson={lesson} />
                    <div style={{ padding: "14px 16px" }}>
                      <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 15, color: INK, marginBottom: 4 }}>
                        {lesson.title}
                      </div>
                      <div style={{ fontSize: 13, color: MUTED, lineHeight: 1.4 }}>{lesson.description}</div>
                      {(lesson.items || []).length === 0 && (progress[lesson.id] || {}).completed && (
                        <div style={{ marginTop: 10, fontSize: 12, fontWeight: 600, color: "#1E7A45" }}>✓ Learned</div>
                      )}
                      {(lesson.items || []).length > 0 && (() => {
                        const total = lesson.items.length;
                        const n = Math.min(((progress[lesson.id] || {}).completed_items || []).length, total);
                        return (
                          <div style={{ marginTop: 10 }}>
                            <div style={{ height: 5, borderRadius: 3, background: "#EAE7F7", overflow: "hidden" }}>
                              <div style={{ width: `${(n / total) * 100}%`, height: "100%", background: SIGNAL, transition: "width 0.3s" }} />
                            </div>
                            <div style={{ fontSize: 11.5, color: MUTED, marginTop: 5 }}>{n} of {total} learned</div>
                          </div>
                        );
                      })()}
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

function LessonDetail({ lesson, onBack, done = [], onToggle, lessonDone = false, onToggleLesson }) {
  const items = lesson.items || [];
  const [started, setStarted] = useState(items.length === 0); // no items = nothing to "start", just show content
  const [currentIndex, setCurrentIndex] = useState(0);
  const current = items[currentIndex];
  const isDone = (it) => !!it && done.includes(it.id);
  const learnedCount = items.filter(isDone).length;

  const backLink = (
    <button
      onClick={onBack}
      style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: MUTED, fontSize: 13, cursor: "pointer", marginBottom: 14, padding: 0 }}
    >
      <ArrowLeft size={15} />
      Back to lessons
    </button>
  );

  const goPrev = () => setCurrentIndex((i) => Math.max(0, i - 1));
  const goNext = () => setCurrentIndex((i) => Math.min(items.length - 1, i + 1));

  // ← / → keys move between signs
  useEffect(() => {
    if (!started) return;
    const onKey = (e) => {
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [started, items.length]);

  // Intro card: cover, title, letter chips, progress and a Start / Continue button
  if (!started || items.length === 0) {
    const firstUnlearned = items.findIndex((it) => !isDone(it));
    const allLearned = items.length > 0 && learnedCount === items.length;
    const pct = items.length > 0 ? (learnedCount / items.length) * 100 : 0;
    const begin = () => {
      setCurrentIndex(allLearned || firstUnlearned < 0 ? 0 : firstUnlearned);
      setStarted(true);
    };

    return (
      <div style={{ maxWidth: 840, margin: "0 auto", minHeight: "calc(100vh - 110px)", display: "flex", flexDirection: "column" }}>
        {backLink}
        <div style={{ flex: 1, display: "flex", alignItems: "center", paddingBottom: 70 }}>
          <div style={{ width: "100%", display: "flex", flexWrap: "wrap", alignItems: "stretch", background: "#FFFFFF", border: `1px solid ${CARD_BORDER}`, borderRadius: 18, overflow: "hidden", boxShadow: "0 10px 30px rgba(30,27,75,0.09)" }}>
            {/* Cover on the left */}
            <div style={{ flex: "0 0 330px", maxWidth: "100%", minHeight: 290, background: "#EDEAFB", overflow: "hidden" }}>
              <LessonCover lesson={lesson} height={290} />
            </div>

            {/* Details on the right */}
            <div style={{ flex: "1 1 290px", padding: "36px 40px", display: "flex", flexDirection: "column", justifyContent: "center", textAlign: "left", boxSizing: "border-box" }}>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 27, fontWeight: 700, color: INK, margin: "0 0 8px" }}>
                {lesson.title}
              </h1>
              {lesson.description && (
                <p style={{ color: MUTED, fontSize: 15, lineHeight: 1.55, margin: "0 0 20px" }}>{lesson.description}</p>
              )}

              {lesson.content && (
                <div style={{ fontSize: 14.5, color: INK, lineHeight: 1.7, whiteSpace: "pre-wrap", margin: "0 0 16px" }}>
                  {lesson.content}
                </div>
              )}

              {items.length > 0 && (
                <>
                  <div style={{ height: 7, borderRadius: 4, background: "#EAE7F7", overflow: "hidden" }}>
                    <div style={{ width: `${pct}%`, height: "100%", background: SIGNAL, transition: "width 0.3s" }} />
                  </div>
                  <div style={{ fontSize: 13.5, color: MUTED, margin: "9px 0 24px" }}>
                    {learnedCount} of {items.length} signs learned
                  </div>
                  <div>
                    <button
                      onClick={begin}
                      style={{
                        background: INK, color: PAPER, border: "none", borderRadius: 12, padding: "13px 38px",
                        fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 16, cursor: "pointer",
                      }}
                    >
                      {allLearned ? "Review" : learnedCount > 0 ? "Continue" : "Start"}
                    </button>
                  </div>
                </>
              )}

              {items.length === 0 && onToggleLesson && (
                <div>
                  <button
                    onClick={() => onToggleLesson(!lessonDone)}
                    style={{
                      padding: "13px 34px", borderRadius: 12, cursor: "pointer", marginTop: 4,
                      fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 16,
                      background: lessonDone ? "#E6F6EC" : INK,
                      color: lessonDone ? "#1E7A45" : PAPER,
                      border: lessonDone ? "1px solid #BFE5CC" : "1px solid transparent",
                      transition: "all 0.15s",
                    }}
                  >
                    {lessonDone ? "✓ Learned" : "Mark as learned"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {backLink}
      <div style={{ background: "#FFFFFF", border: `1px solid ${CARD_BORDER}`, borderRadius: 16, overflow: "hidden", boxShadow: "0 8px 24px rgba(30,27,75,0.06)" }}>
        <div style={{ padding: "28px 32px" }}>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: 24, fontWeight: 700, color: INK, margin: "0 0 8px", textAlign: "center" }}>
            {lesson.title}
          </h1>
          {lesson.description && (
            <p style={{ color: MUTED, fontSize: 15, margin: "0 0 24px", textAlign: "center" }}>{lesson.description}</p>
          )}

          {started && current && (
            <>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "stretch",
                  border: `1px solid ${CARD_BORDER}`,
                  borderRadius: 20,
                  overflow: "hidden",
                  maxWidth: 720,
                  margin: "0 auto",
                  background: "#FFFFFF",
                  boxShadow: "0 12px 32px rgba(30,27,75,0.10)",
                }}
              >
                {/* Image panel — plain white so the white-background PNGs blend in */}
                <div style={{ position: "relative", flex: "0 0 300px", maxWidth: "100%", background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", padding: 16, boxSizing: "border-box" }}>
                  <span
                    style={{
                      position: "absolute", top: 14, left: 14,
                      minWidth: 34, height: 34, padding: "0 8px", boxSizing: "border-box",
                      borderRadius: 10, background: INK, color: PAPER,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 16,
                    }}
                  >
                    {current.label}
                  </span>
                  {current.image_id ? (
                    <img
                      src={imageSrc(current.image_id)}
                      alt={current.label}
                      style={{ width: "100%", height: 260, objectFit: "contain", display: "block" }}
                    />
                  ) : (
                    <div style={{ height: 260, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 96, color: INK }}>
                      {current.label}
                    </div>
                  )}
                </div>

                {/* Instructions panel */}
                <div style={{ flex: "1 1 260px", padding: "28px 32px", display: "flex", flexDirection: "column", justifyContent: "center", background: PAPER, borderLeft: `1px solid ${CARD_BORDER}`, boxSizing: "border-box" }}>
                  <div style={{ fontSize: 11.5, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: SIGNAL, marginBottom: 10 }}>
                    How to sign it
                  </div>
                  <div style={{ fontSize: 15, color: INK, opacity: 0.85, lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
                    {current.description || "No description yet."}
                  </div>
                  {onToggle && current.id && (
                    <button
                      onClick={() => onToggle(current.id, !isDone(current))}
                      style={{
                        alignSelf: "flex-start", marginTop: 20, padding: "10px 18px", borderRadius: 10, cursor: "pointer",
                        fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 14,
                        background: isDone(current) ? "#E6F6EC" : INK,
                        color: isDone(current) ? "#1E7A45" : PAPER,
                        border: isDone(current) ? "1px solid #BFE5CC" : "1px solid transparent",
                        transition: "all 0.15s",
                      }}
                    >
                      {isDone(current) ? "✓ Learned" : "Mark as learned"}
                    </button>
                  )}
                </div>
              </div>

              {/* Jump between signs */}
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8, maxWidth: 720, margin: "18px auto 0" }}>
                {items.map((it, i) => {
                  const active = i === currentIndex;
                  const learned = isDone(it);
                  return (
                    <button
                      key={it.id || i}
                      onClick={() => setCurrentIndex(i)}
                      aria-label={`Go to ${it.label}`}
                      style={{
                        minWidth: 34, height: 34, padding: "0 8px", boxSizing: "border-box",
                        borderRadius: 10, cursor: "pointer",
                        border: `1px solid ${active ? INK : learned ? "#BFE5CC" : CARD_BORDER}`,
                        background: active ? INK : learned ? "#E6F6EC" : "#FFFFFF",
                        color: active ? PAPER : learned ? "#1E7A45" : MUTED,
                        fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 14,
                        transition: "all 0.15s",
                      }}
                    >
                      {it.label}
                    </button>
                  );
                })}
              </div>

              <div style={{ textAlign: "center", fontSize: 12.5, color: MUTED, marginTop: 12 }}>
                {learnedCount} of {items.length} signs learned
              </div>

              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 20, marginTop: 18 }}>
                <button
                  onClick={goPrev}
                  disabled={currentIndex === 0}
                  style={{
                    display: "flex", alignItems: "center", gap: 6,
                    background: currentIndex === 0 ? PAPER : "#FFFFFF",
                    border: `1px solid ${CARD_BORDER}`,
                    borderRadius: 10, padding: "10px 20px",
                    color: currentIndex === 0 ? MUTED : INK,
                    fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 14,
                    cursor: currentIndex === 0 ? "default" : "pointer",
                    opacity: currentIndex === 0 ? 0.5 : 1,
                  }}
                >
                  ← Previous
                </button>

                <div style={{ fontSize: 13, color: MUTED, minWidth: 56, textAlign: "center" }}>
                  {currentIndex + 1} of {items.length}
                </div>

                <button
                  onClick={goNext}
                  disabled={currentIndex === items.length - 1}
                  style={{
                    display: "flex", alignItems: "center", gap: 6,
                    background: currentIndex === items.length - 1 ? PAPER : INK,
                    border: "none",
                    borderRadius: 10, padding: "10px 20px",
                    color: currentIndex === items.length - 1 ? MUTED : PAPER,
                    fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 14,
                    cursor: currentIndex === items.length - 1 ? "default" : "pointer",
                    opacity: currentIndex === items.length - 1 ? 0.5 : 1,
                  }}
                >
                  Next →
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}

// Cover for a lesson card:
// 1) the uploaded cover image, if the admin added one
// 2) otherwise a collage of the lesson's first three signs (big letters on tilted cards)
// 3) otherwise (word lessons with no signs) the word on a front card, with two blank cards behind it
// Everything scales with `height`, so the same cover works small (grid cards) and large (lesson intro).
const COVER_H = 130;

function LessonCover({ lesson, height = COVER_H }) {
  const items = lesson.items || [];
  const sample = items.slice(0, 3);
  const k = height / COVER_H;

  if (lesson.image_id) {
    return <img src={imageSrc(lesson.image_id)} alt="" style={{ width: "100%", height, flexShrink: 0, objectFit: "cover", display: "block" }} />;
  }

  const shadow = `0 ${6 * k}px ${14 * k}px rgba(30,27,75,0.12)`;

  if (sample.length > 1) {
    const w = 56 * k;
    const h = 76 * k;
    const tilt = sample.length === 1 ? [0] : sample.length === 2 ? [-8, 8] : [-12, -2, 10];
    const base = (height - h) / 2;
    const top = [base + 7 * k, base - 1 * k, base + 9 * k];
    return (
      <div style={{ position: "relative", width: "100%", height, flexShrink: 0, background: "#EDEAFB", overflow: "hidden" }}>
        {sample.map((it, i) => (
          <div
            key={it.id || i}
            style={{
              position: "absolute",
              top: top[i],
              left: `calc(50% + ${(i - (sample.length - 1) / 2) * 38 * k}px - ${w / 2}px)`,
              width: w,
              height: h,
              boxSizing: "border-box",
              background: "#FFFFFF",
              border: `1px solid ${CARD_BORDER}`,
              borderRadius: 10 * k,
              boxShadow: shadow,
              transform: `rotate(${tilt[i]}deg)`,
              zIndex: i === 1 ? 2 : 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: "'Playfair Display', Georgia, serif",
              fontWeight: 700,
              fontSize: 28 * k,
              color: INK,
            }}
          >
            {it.label}
          </div>
        ))}
      </div>
    );
  }

  const word = lesson.title || "";
  const wordSize = (word.length <= 6 ? 26 : word.length <= 10 ? 22 : 17) * k;
  const w = 112 * k;
  const h = 76 * k;
  const baseTop = (height - h) / 2;
  const cardBase = {
    position: "absolute",
    top: baseTop,
    left: `calc(50% - ${w / 2}px)`,
    width: w,
    height: h,
    boxSizing: "border-box",
    background: "#FFFFFF",
    border: `1px solid ${CARD_BORDER}`,
    borderRadius: 10 * k,
    boxShadow: shadow,
  };
  return (
    <div style={{ position: "relative", width: "100%", height, flexShrink: 0, background: "#EDEAFB", overflow: "hidden" }}>
      <div style={{ ...cardBase, transform: `translateX(${-26 * k}px) rotate(-12deg)`, zIndex: 0 }} />
      <div style={{ ...cardBase, transform: `translateX(${26 * k}px) rotate(10deg)`, zIndex: 0 }} />
      <div
        style={{
          ...cardBase,
          top: baseTop - 3 * k,
          transform: "rotate(-2deg)",
          zIndex: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: `0 ${8 * k}px`,
          fontFamily: "'Playfair Display', Georgia, serif",
          fontWeight: 700,
          fontSize: wordSize,
          lineHeight: 1.1,
          color: INK,
        }}
      >
        {word}
      </div>
    </div>
  );
}