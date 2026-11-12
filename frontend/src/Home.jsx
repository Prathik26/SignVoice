import { BookOpen, ScanEye, Languages, ListChecks, TrendingUp } from "lucide-react";
import Logo from "./Logo";
import GradientWaves from "./components/GradientWaves";
import TiltedCard from "./components/TiltedCard";
import BlurText from "./components/BlurText";

const INK = "#1E1B4B";
const INK_2 = "#322C6D";
const PAPER = "#F6F4FC";
const SIGNAL = "#7C6FF0";
const AMBER = "#5B8DEF";
const MUTED = "#8D8AB3";
const CARD_BORDER = "#E4E1F5";

const NAV_LINK = { color: MUTED, fontSize: 14, fontFamily: "'Playfair Display', serif", fontWeight: 600, textDecoration: "none" };

const FEATURES = [
  { icon: BookOpen, title: "Learn", body: "Structured lessons that build your sign vocabulary." },
  { icon: ScanEye, title: "Recognition", body: "Your webcam reads your signs and converts them to text or voice." },
  { icon: Languages, title: "Translation", body: "Turn speech or typed text into sign language demonstrations." },
  { icon: ListChecks, title: "Quiz", body: "Test what you've learned so far." },
  { icon: TrendingUp, title: "Progress", body: "Track streaks, accuracy, and signs learned." },
];

export default function Home({ onGetStarted, onLogin }) {
  return (
    <div style={{ minHeight: "100vh", width: "100vw", background: "transparent", fontFamily: "Inter, sans-serif", position: "relative", zIndex: 1 }}>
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
        .hero-word { display: inline-flex; margin: 0; vertical-align: baseline; font: inherit; }
        .hero-learn { color: ${INK}; }
        .hero-practice { color: #4E4599; }
        .hero-communicate { color: ${SIGNAL}; }
        html { scroll-behavior: smooth; }
        body { display: block !important; place-items: normal !important; }
      `}</style>
      {/* Wave band — starts behind the Get Started button and runs down behind the testimonial */}
      <div style={{ position: "relative", width: "100%", overflow: "hidden", minHeight: "auto" }}>
      {/* Nav */}
      <div style={{ position: "relative", zIndex: 10, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "22px 48px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 20, color: INK }}>
          <Logo size={34} badge />
          SignVoice
        </div>
        <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
          <a href="#about" style={NAV_LINK}>About</a>
          <a href="#contact" style={NAV_LINK}>Contact</a>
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
        <section id="about" style={{ position: "relative", zIndex: 1 }}>
          <div style={{ maxWidth: 720, margin: "0 auto", textAlign: "center", padding: "150px 24px 24px" }}>
            <div style={{ textAlign: "center" }}>
              <h1 style={{ fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 48, lineHeight: 1.15, color: INK, margin: "0 0 18px" }}>
                <BlurText as="span" text="Learn." startDelay={0} direction="bottom" className="hero-word hero-learn" />{" "}
                <BlurText as="span" text="Practice." startDelay={180} direction="bottom" className="hero-word hero-practice" />{" "}
                <BlurText as="span" text="Communicate." startDelay={360} direction="bottom" className="hero-word hero-communicate" />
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
          </div>
        </section>
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 0,
            WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 18%)",
            maskImage: "linear-gradient(to bottom, transparent 0%, black 18%)",
          }}
        >
          <GradientWaves
            horizonColor="#C4B5FD"
            waveColor="#3832b1"
            crestColor="#FFFFFF"
            speed={0.4}
            amplitude={5}
            waveScale={0.6}
            waveRatio={0.9}
            swell={35}
            turbulence={20}
            tilt={1.11}
            zoom={1}
            height={6}
            fogDepth={15}
            detail="medium"
            brightness={1}
            opacity={1}
            mouseInteraction
            parallaxStrength={0.5}
            grain
            grainIntensity={0.05}
          />
        </div>

        {/* Fade the waves into the About section below */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 160,
            zIndex: 0,
            pointerEvents: "none",
            background: `linear-gradient(to bottom, rgba(246,244,252,0) 0%, ${PAPER} 100%)`,
          }}
        />

        {/* Feature cards */}
        <div style={{ position: "relative", zIndex: 1, maxWidth: 1000, margin: "0 auto", padding: "40px 24px 60px" }}>
          <div className="features-grid" style={{ display: "grid", gap: 16 }}>
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <TiltedCard
                  key={f.title}
                  captionText={f.title}
                  containerHeight="100%"
                  containerWidth="100%"
                  imageHeight="100%"
                  imageWidth="100%"
                  showTooltip={false}
                  rotateAmplitude={8}
                >
                  <div
                    style={{
                      width: "100%",
                      height: "100%",
                      minHeight: 190,
                      boxSizing: "border-box",
                      background: "#FFFFFF",
                      border: `1px solid ${CARD_BORDER}`,
                      borderRadius: 14,
                      padding: 22,
                      boxShadow: "0 1px 3px rgba(30,27,75,0.06)",
                    }}
                  >
                    <div
                      className="feature-badge"
                      style={{
                        width: 40, height: 40, borderRadius: 10,
                        background: `linear-gradient(160deg, ${INK} 0%, ${INK_2} 100%)`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        marginBottom: 14,
                      }}
                    >
                      <Icon size={18} color={PAPER} />
                    </div>
                    <div style={{ fontFamily: "'Playfair Display', serif", fontWeight: 600, fontSize: 15, color: INK, marginBottom: 6 }}>
                      {f.title}
                    </div>
                    <div style={{ fontSize: 13, color: MUTED, lineHeight: 1.5 }}>{f.body}</div>
                  </div>
                </TiltedCard>
              );
            })}
          </div>
        </div>

        {/* Testimonial */}
        <div style={{ position: "relative", zIndex: 1, maxWidth: 560, margin: "0 auto", textAlign: "center", padding: "40px 24px 110px" }}>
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
      </div>

      {/* Footer (also the Contact section) */}
      <div id="contact" style={{ background: INK, borderTop: "2px solid #C4B5FD", position: "relative", zIndex: 1 }}>
        <div style={{ maxWidth: 1000, margin: "0 auto", padding: "36px 24px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 20, textAlign: "left" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, fontFamily: "'Playfair Display', serif", fontWeight: 700, fontSize: 18, color: PAPER }}>
              <Logo size={28} />
              SignVoice
            </div>
            <div style={{ fontSize: 13, color: "#B9B5DD", marginTop: 8 }}>Learn. Practice. Communicate.</div>
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, letterSpacing: "0.16em", textTransform: "uppercase", color: "#8D8AB3", marginBottom: 6 }}>Contact</div>
            <a href="mailto:signvoice.help@gmail.com" style={{ fontSize: 15, color: PAPER, textDecoration: "none" }}>
              signvoice.help@gmail.com
            </a>
          </div>
          <div style={{ fontSize: 12.5, color: "#8D8AB3" }}>© 2026 SignVoice</div>
        </div>
      </div>
    </div>
  );
}