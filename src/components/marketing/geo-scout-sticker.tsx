/** Decorative About-section sticker (GEO explainer). */
export function GeoScoutSticker() {
  return (
    <div className="transparency-sticker-float relative w-full max-w-[260px] -rotate-1 rounded-3xl border-2 border-[#1e1b4b] bg-gradient-to-br from-[#fef9c3] to-[#fde68a] p-7 shadow-[6px_6px_0_#1e1b4b]">
      <p className="text-sm font-semibold text-[#78716c]">What we actually do</p>
      <p className="mt-3 text-[1.35rem] font-bold leading-snug tracking-tight text-[#1e1b4b]">
        We ask AI the questions your customers ask.
      </p>
      <p className="mt-3 text-[0.95rem] leading-relaxed text-[#57534e]">
        You see who gets mentioned, who does not, and what to update on your site.
      </p>

      <svg
        viewBox="0 0 120 88"
        className="mt-6 h-[5.5rem] w-full"
        role="img"
        aria-label="Chat bubbles with a magnifying glass"
      >
        <rect x="4" y="52" width="112" height="32" rx="8" fill="#1e1b4b" opacity="0.06" />
        <path
          d="M18 28h52a8 8 0 0 1 8 8v14a8 8 0 0 1-8 8H34l-10 9v-9h-6a8 8 0 0 1-8-8V36a8 8 0 0 1 8-8z"
          fill="#fff"
          stroke="#1e1b4b"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M58 38h36M58 46h28"
          stroke="#94a3b8"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M72 14h34a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H86l-7 6v-6H72a6 6 0 0 1-6-6V20a6 6 0 0 1 6-6z"
          fill="#ede9fe"
          stroke="#6d28d9"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M80 22h22M80 28h16"
          stroke="#a78bfa"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="94" cy="58" r="14" fill="#fff" stroke="#ff6b35" strokeWidth="2.5" />
        <path
          d="M104 68l12 12"
          stroke="#ff6b35"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="92" cy="56" r="5" fill="none" stroke="#ff6b35" strokeWidth="2" />
      </svg>
    </div>
  );
}