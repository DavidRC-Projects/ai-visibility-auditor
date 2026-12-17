/** Customer-facing product name (GEO visibility, transparency-first). */
export const PRODUCT_NAME = "Glassline";

export const PRODUCT_TAGLINE =
  "A clear line of sight into ChatGPT and Gemini recommendations for local businesses.";

/** Stripe checkout and one-off report label */
export const PRODUCT_REPORT_LABEL = "Glassline visibility report";

/** PDF cover title */
export const PRODUCT_PDF_TITLE = "Glassline visibility report";

export function pageTitle(suffix: string): string {
  return `${suffix} · ${PRODUCT_NAME}`;
}