import { PRODUCT_NAME, PRODUCT_REPORT_LABEL, PRODUCT_TAGLINE } from "@/src/lib/brand/product";
import { REPORT_PRICE_DISPLAY } from "@/src/lib/marketing/transparency";

/** Primary meta description for the marketing homepage (Google + social previews). */
export const HOME_META_DESCRIPTION =
  `${PRODUCT_NAME} helps local and service businesses see how ChatGPT and Gemini answer customer questions, ` +
  "where competitors get recommended instead of you, and what to fix on your website. " +
  `Free scan available; full GEO visibility report ${REPORT_PRICE_DISPLAY}.`;

export const HOME_META_TITLE =
  `${PRODUCT_NAME} | GEO visibility reports for local businesses`;

export const SEO_KEYWORDS = [
  "generative engine optimisation",
  "GEO",
  "AI visibility",
  "ChatGPT visibility",
  "Gemini visibility",
  "local business SEO",
  "AI search recommendations",
  "competitor visibility",
  PRODUCT_REPORT_LABEL,
  PRODUCT_NAME,
  PRODUCT_TAGLINE,
].join(", ");