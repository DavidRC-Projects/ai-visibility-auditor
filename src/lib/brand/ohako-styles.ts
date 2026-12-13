/**
 * Visual tokens extracted from ohako.stream (reference only).
 * Primary CTA ~ #ff6b35, page ~ #f0f0f0, ink ~ #0a0a0a, neon accent ~ #c44dff.
 */
export const ohako = {
  page: "min-h-full bg-[#f0f0f0] text-[#0a0a0a]",
  topBar:
    "flex items-center justify-between bg-black px-4 py-3 text-xs font-bold uppercase tracking-wide text-white sm:px-6",
  hero: "relative overflow-hidden bg-black px-6 py-14 text-white sm:py-20",
  heroTitle:
    "font-[family-name:var(--font-jakarta)] text-4xl font-normal uppercase leading-[0.95] tracking-tight sm:text-6xl md:text-7xl",
  heroIllustration:
    "relative mx-auto mt-10 aspect-[4/5] max-w-sm overflow-hidden rounded-lg bg-[#ead4ff] sm:mt-0 sm:max-w-md",
  dateStamp:
    "text-[10px] font-bold uppercase tracking-[0.25em] text-[#0a0a0a]/70",
  sectionLabel:
    "text-[10px] font-bold uppercase tracking-[0.3em] text-[#0a0a0a]",
  h2: "font-[family-name:var(--font-jakarta)] text-2xl font-normal text-[#0a0a0a] sm:text-3xl",
  body: "text-sm leading-relaxed text-[#0a0a0a]/80 sm:text-base",
  /** ohako.stream “Start” button */
  btnCta:
    "inline-flex h-11 items-center gap-2 rounded-lg bg-[#ff6b35] px-6 text-sm font-bold text-[#0a0a0a] transition hover:bg-[#ff7f4d] sm:h-12 sm:px-8 sm:text-base",
  btnCtaLg:
    "inline-flex h-12 items-center gap-2 rounded-lg bg-[#ff6b35] px-8 text-base font-bold text-[#0a0a0a] transition hover:bg-[#ff7f4d]",
  btnGhost:
    "inline-flex h-11 items-center justify-center rounded-lg border border-[#0a0a0a] bg-transparent px-6 text-sm font-semibold text-[#0a0a0a]",
  card: "rounded-lg border border-[#0a0a0a]/10 bg-white p-6 shadow-sm",
  input:
    "h-11 w-full rounded-lg border border-[#0a0a0a]/15 bg-white px-3 text-[#0a0a0a] outline-none focus:border-[#ff6b35] focus:ring-2 focus:ring-[#ff6b35]/30",
  label: "text-xs font-bold uppercase tracking-wide text-[#0a0a0a]/70",
  stepFrame:
    "flex h-24 w-24 shrink-0 items-center justify-center rounded-lg bg-[#ead4ff] text-2xl font-bold text-[#0a0a0a]/30",
  resultCard:
    "overflow-hidden rounded-lg border border-[#0a0a0a]/10 bg-white shadow-md",
  resultArt: "aspect-square w-full bg-gradient-to-br from-[#ead4ff] to-[#c44dff]/40",
  limeBadge:
    "inline-block bg-[#c44dff] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0a0a0a]",
} as const;