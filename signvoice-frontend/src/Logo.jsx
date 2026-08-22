// Reusable SignVoice mark — the diagonal interlocking rings with a soundwave accent.
// Pass `badge` on light backgrounds so the mark sits on a small dark rounded square instead of disappearing.
export default function Logo({ size = 28, badge = false }) {
  const mark = (
    <svg
      width={badge ? size * 0.7 : size}
      height={badge ? size * 0.7 : size}
      viewBox="0 0 120 120"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M37.0,65.6 A26,26 0 1,1 71.6,31.0"
        fill="none"
        stroke="#F6F4FC"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d="M83.0,54.4 A26,26 0 1,1 48.4,89.0"
        fill="none"
        stroke="#7C6FF0"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <g fill="#F6F4FC">
        <rect x="52" y="53" width="4" height="14" rx="2" />
        <rect x="58" y="48" width="4" height="24" rx="2" />
        <rect x="64" y="53" width="4" height="14" rx="2" />
      </g>
    </svg>
  );

  if (!badge) return mark;

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.28,
        background: "linear-gradient(160deg, #1E1B4B 0%, #322C6D 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
    >
      {mark}
    </div>
  );
}
