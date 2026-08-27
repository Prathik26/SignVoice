import { BookOpen, ScanEye, Languages, ListChecks, TrendingUp } from "lucide-react";
import Logo from "./Logo";

const INK = "#1E1B4B";
const INK_2 = "#322C6D";
const PAPER = "#F6F4FC";
const SIGNAL = "#7C6FF0";
const AMBER = "#5B8DEF";
const MUTED = "#8D8AB3";
const CARD_BORDER = "#E4E1F5";

const FEATURES = [
  { icon: BookOpen, title: "Learn", body: "Structured lessons that build your sign vocabulary." },
  { icon: ScanEye, title: "Recognition", body: "Your webcam reads your signs and converts them to text or voice." },
  { icon: Languages, title: "Translation", body: "Turn speech or typed text into sign language demonstrations." },
  { icon: ListChecks, title: "Quiz", body: "Test what you've learned so far." },
  { icon: TrendingUp, title: "Progress", body: "Track streaks, accuracy, and signs learned." },
];

export default function Home({ onGetStarted, onLogin }) {
  return (
    <div style={{ minHeight: "100vh", width: "100vw", background: PAPER, fontFamily: "Inter, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700;800&family=Inter:wght@400;500;600&display=swap');
        html, body, #root { margin: 0; padding: 0; width: 100%; max-width: none; }
        .features-grid { grid-template-columns: repeat(5, 1fr); }
        @media (max-width: 900px) {
          .features-grid { grid-template-columns: repeat(3, 1fr); }
        }
        @media (max-width: 600px) {
          .features-grid { grid-template-columns: repeat(1, 1fr); }
        }
        .hero-word {
          display: inline-block;
          opacity: 0;
          transform: translateY(16px);
          animation: heroRiseIn 0.6s ease forwards;
          transition: transform 0.2s ease;
          cursor: default;
        }
        .hero-word:hover {
          transform: translateY(-4px);
        }
        .hero-word:nth-child(1) { animation-delay: 0.1s; }
        .hero-word:nth-child(2) { animation-delay: 0.3s; }
        .hero-word:nth-child(3) { animation-delay: 0.5s; }
        @keyframes heroRiseIn {
          to { opacity: 1; transform: translateY(0); }
        }
        body { display: block !important; place-items: normal !important; }
      `}</style>

      {/* Nav */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px 48px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 20, color: INK }}>
          <Logo size={34} badge />
          SignVoice
        </div>
        <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
          <a
            href="#contact"
            style={{ color: MUTED, fontSize: 14, fontFamily: "'Playfair Display', serif", fontWeight: 600, textDecoration: "none" }}
          >
            Contact
          </a>
          <button
            onClick={onLogin}
            style={{ background: "none", border: "none", color: INK, fontSize: 14, fontFamily: "'Playfair Display', serif", fontWeight: 600, cursor: "pointer" }}
          >
            Log in
          </button>
          <button
            onClick={onGetStarted}
            style={{
              background: INK,
              color: PAPER,
              border: "none",
              borderRadius: 10,
              padding: "10px 20px",
              fontFamily: "'Playfair Display', serif",
              fontWeight: 600,
              fontSize: 14,
              cursor: "pointer",
              transition: "box-shadow 0.15s, transform 0.15s",
              boxShadow: "0 2px 6px rgba(30,27,75,0.18)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.boxShadow = "0 6px 16px rgba(30,27,75,0.28)";
              e.currentTarget.style.transform = "translateY(-1px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.boxShadow = "0 2px 6px rgba(30,27,75,0.18)";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            Sign up
          </button>
        </div>
      </div>

      {/* Hero */}
      <div style={{ maxWidth: 720, margin: "0 auto", textAlign: "center", padding: "64px 24px 56px" }}>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 48, lineHeight: 1.15, color: INK, margin: "0 0 18px" }}>
          <span className="hero-word" style={{ color: INK }}>Learn.</span>{" "}
          <span className="hero-word" style={{ color: "#4E4599" }}>Practice.</span>{" "}
          <span className="hero-word" style={{ color: SIGNAL }}>Communicate.</span>
        </h1>
        <p style={{ fontSize: 17, color: MUTED, lineHeight: 1.6, maxWidth: 520, margin: "0 auto 32px" }}>
          SignVoice teaches sign language, recognizes your signs in real time, and
          translates between sign and speech — all in one place.
        </p>
        <button
          onClick={onGetStarted}
          style={{
            background: SIGNAL,
            color: PAPER,
            border: "none",
            borderRadius: 12,
            padding: "14px 32px",
            fontFamily: "'Playfair Display', serif",
            fontWeight: 600,
            fontSize: 15,
            cursor: "pointer",
            transition: "box-shadow 0.15s, transform 0.15s",
            boxShadow: "0 4px 12px rgba(124,111,240,0.35)",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.boxShadow = "0 10px 24px rgba(124,111,240,0.45)";
            e.currentTarget.style.transform = "translateY(-2px)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.boxShadow = "0 4px 12px rgba(124,111,240,0.35)";
            e.currentTarget.style.transform = "translateY(0)";
          }}
        >
          Get Started — it's free
        </button>
      </div>

      {/* Feature cards */}
      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "0 24px 80px" }}>
        <div className="features-grid" style={{ display: "grid", gap: 16 }}>
          {FEATURES.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                style={{
                  background: "#FFFFFF",
                  border: `1px solid ${CARD_BORDER}`,
                  borderRadius: 14,
                  padding: 22,
                  transition: "border-color 0.15s, box-shadow 0.2s, transform 0.2s",
                  boxShadow: "0 1px 3px rgba(30,27,75,0.06)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = SIGNAL;
                  e.currentTarget.style.boxShadow = "0 12px 24px rgba(30,27,75,0.14)";
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.querySelector(".feature-badge").style.transform = "scale(1.08)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = CARD_BORDER;
                  e.currentTarget.style.boxShadow = "0 1px 3px rgba(30,27,75,0.06)";
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.querySelector(".feature-badge").style.transform = "scale(1)";
                }}
              >
                <div
                  className="feature-badge"
                  style={{
                    width: 40, height: 40, borderRadius: 10,
                    background: `linear-gradient(160deg, ${INK} 0%, ${INK_2} 100%)`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    marginBottom: 14,
                    transition: "transform 0.15s",
                  }}
                >
                  <Icon size={18} color={PAPER} />
                </div>
                <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 15, color: INK, marginBottom: 6 }}>
                  {f.title}
                </div>
                <div style={{ fontSize: 13, color: MUTED, lineHeight: 1.5 }}>{f.body}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Testimonial */}
      <div style={{ maxWidth: 560, margin: "0 auto", textAlign: "center", padding: "20px 24px 80px" }}>
        <div
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: 48,
            lineHeight: 0.5,
            color: SIGNAL,
            opacity: 0.5,
          }}
        >
          "
        </div>
        <p
          style={{
            fontSize: 18,
            lineHeight: 1.6,
            color: INK,
            fontStyle: "italic",
            margin: "8px 0 0",
          }}
        >
          I signed my first full sentence to my little sister last week. She just smiled — that's when I knew this was working.
        </p>
        <div
          style={{
          fontFamily: "'Playfair Display', serif",
            fontSize: 48,
            lineHeight: 1,
            color: SIGNAL,
            opacity: 0.5,
          }}
        >
          "
        </div>
        <div style={{ fontSize: 13, color: MUTED, fontFamily: "'Playfair Display', serif" }}>
          — Lolakshi, SignVoice learner
        </div>
      </div>

      {/* Contact */}
      <div style={{ background: INK, padding: "48px 24px", textAlign: "center" }} id="contact">
        <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 16, color: PAPER, marginBottom: 8 }}>
          Get in touch
        </div>
        <a
          href="mailto:hello@signvoice.app"
          style={{ fontSize: 15, color: SIGNAL, textDecoration: "none" }}
        >
          hello@signvoice.app
        </a>
      </div>
    </div>
  );
}