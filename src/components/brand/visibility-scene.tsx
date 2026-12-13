"use client";

import { useId } from "react";

type Props = {
  className?: string;
};

/**
 * Glass search card, rising bars, and a magnifying glass — the hero visual
 * in place of a character.
 */
export function VisibilityScene({ className = "" }: Props) {
  const uid = useId().replace(/:/g, "");
  return (
    <div className={`preview-scene-float relative mx-auto w-full max-w-xl ${className}`}>
      <svg
        viewBox="0 0 680 520"
        className="h-auto w-full"
        role="img"
        aria-label="Search results for a local business beside a rising visibility chart"
      >
        <defs>
          <linearGradient id={`glass-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f4f8ff" stopOpacity="0.96" />
            <stop offset="55%" stopColor="#dbeafe" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0.72" />
          </linearGradient>
          <linearGradient id={`bar-${uid}`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="55%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#c084fc" />
          </linearGradient>
          <linearGradient id={`orbit-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0" />
            <stop offset="35%" stopColor="#67e8f9" />
            <stop offset="70%" stopColor="#e879f9" />
            <stop offset="100%" stopColor="#a855f7" stopOpacity="0.2" />
          </linearGradient>
          <filter id={`shadow-${uid}`} x="-20%" y="-20%" width="140%" height="150%">
            <feDropShadow dx="0" dy="22" stdDeviation="16" floodColor="#4c1d95" floodOpacity="0.45" />
          </filter>
          <filter id={`glow-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="6" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <ellipse cx="250" cy="250" rx="210" ry="150" fill="#312e81" opacity="0.35" />
        <path
          d="M40 80c80-40 160-20 220 30"
          fill="none"
          stroke="#60a5fa"
          strokeOpacity="0.25"
          strokeWidth="28"
          strokeLinecap="round"
        />

        <ellipse
          className="preview-scene-orbit"
          cx="360"
          cy="310"
          rx="250"
          ry="78"
          fill="none"
          stroke={`url(#orbit-${uid})`}
          strokeWidth="3"
          transform="rotate(-18 360 310)"
        />

        <g filter={`url(#shadow-${uid})`} transform="translate(48 36) rotate(-11 230 190)">
          <rect width="470" height="330" rx="28" fill={`url(#glass-${uid})`} stroke="#fff" strokeOpacity="0.65" />
          <circle cx="28" cy="26" r="6" fill="#fb7185" />
          <circle cx="48" cy="26" r="6" fill="#fbbf24" />
          <circle cx="68" cy="26" r="6" fill="#34d399" />

          <rect x="24" y="56" width="422" height="52" rx="16" fill="#fff" fillOpacity="0.62" stroke="#fff" strokeOpacity="0.8" />
          <circle cx="52" cy="82" r="9" fill="none" stroke="#6366f1" strokeWidth="2.4" />
          <path d="M58 88l6 6" stroke="#6366f1" strokeWidth="2.4" strokeLinecap="round" />
          <text
            x="74"
            y="88"
            fill="#334155"
            fontSize="20"
            fontFamily="var(--font-jakarta), ui-sans-serif, system-ui"
            fontWeight="600"
          >
            best local plumber?
          </text>

          <rect x="24" y="126" width="422" height="108" rx="18" fill="#fff" fillOpacity="0.5" />
          <rect x="40" y="144" width="56" height="48" rx="10" fill="#dbeafe" />
          <path d="M48 168h40v4H48z" fill="#4f46e5" />
          <path d="M50 168v-8h6l4-6 4 6h6l4-6 4 6h6v8" fill="#6366f1" />
          <rect x="58" y="174" width="20" height="12" rx="1.5" fill="#4f46e5" />
          <rect x="112" y="150" width="180" height="10" rx="5" fill="#64748b" opacity="0.55" />
          <rect x="112" y="170" width="250" height="8" rx="4" fill="#94a3b8" opacity="0.45" />
          <rect x="112" y="186" width="210" height="8" rx="4" fill="#94a3b8" opacity="0.35" />

          <rect x="40" y="252" width="120" height="10" rx="5" fill="#94a3b8" opacity="0.35" />
          <rect x="40" y="272" width="200" height="8" rx="4" fill="#cbd5e1" opacity="0.7" />
          <rect x="40" y="292" width="36" height="16" rx="4" fill="#c4b5fd" opacity="0.8" />
        </g>

        <g filter={`url(#glow-${uid})`}>
          {[
            { x: 250, h: 42 },
            { x: 308, h: 86 },
            { x: 366, h: 128 },
            { x: 424, h: 172 },
            { x: 482, h: 228 },
          ].map((bar) => (
            <g key={bar.x} className="preview-scene-bar">
              <rect
                x={bar.x}
                y={430 - bar.h}
                width="44"
                height={bar.h}
                rx="12"
                fill={`url(#bar-${uid})`}
              />
              <rect
                x={bar.x + 6}
                y={430 - bar.h + 8}
                width="14"
                height={Math.max(12, bar.h - 20)}
                rx="7"
                fill="#fff"
                opacity="0.28"
              />
            </g>
          ))}
        </g>

        <ellipse cx="390" cy="438" rx="160" ry="14" fill="#a855f7" opacity="0.35" />

        <g transform="translate(548 78)">
          <circle cx="46" cy="46" r="40" fill="#dbeafe" fillOpacity="0.25" stroke="#93c5fd" strokeWidth="10" />
          <circle cx="46" cy="46" r="28" fill="#eff6ff" fillOpacity="0.35" />
          <path d="M76 78l28 32" stroke="#60a5fa" strokeWidth="12" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
