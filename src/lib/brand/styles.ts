/** Warm editorial design tokens (light-only customer surfaces). */
export const brand = {
  paper: "bg-paper text-ink",
  eyebrow: "text-xs font-medium uppercase tracking-[0.2em] text-accent",
  display:
    "font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl",
  displaySm: "font-display text-2xl font-semibold tracking-tight text-ink",
  body: "text-base leading-relaxed text-ink-muted",
  card: "rounded-2xl border border-paper-line bg-paper-card p-6 shadow-sm",
  notice: "rounded-xl border border-paper-line bg-paper-card px-4 py-3 text-sm text-ink-muted",
  noticeAccent:
    "rounded-xl border border-accent/25 bg-accent-soft px-4 py-3 text-sm text-ink",
  /** @deprecated Use `AppButton` / `AppButtonLink` from `@/src/components/brand/app-button`. */
  btnPrimary: "app-btn app-btn--md",
  /** @deprecated Use `AppButton` with `variant="secondary"`. */
  btnSecondary: "app-btn app-btn--md app-btn--secondary",
  input:
    "h-11 rounded-xl border border-paper-line bg-white px-3 text-ink outline-none ring-accent/40 focus:ring-2",
  label: "text-sm font-medium text-ink",
  error: "text-sm text-red-700",
} as const;