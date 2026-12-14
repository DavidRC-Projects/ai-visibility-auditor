/**
 * Plain-language descriptions of what each provider test measures.
 * Safe to import in client components (no secrets).
 */

export const METHODOLOGY_VERSION = "2026.12.1";

export const SUPPORTED_PROVIDER_LABELS = {
  openai: "OpenAI (ChatGPT API)",
  gemini: "Google Gemini API",
} as const;

export type SupportedProviderId = keyof typeof SUPPORTED_PROVIDER_LABELS;

export const PROVIDER_METHODOLOGY: Record<
  SupportedProviderId,
  { measures: string; doesNotMeasure: string }
> = {
  openai: {
    measures:
      "How OpenAI’s API answers customer-style questions when we send them your industry, location, and query text (optionally with web-grounded tooling when enabled).",
    doesNotMeasure:
      "Google Search rankings, Google AI Overviews, or every surface where ChatGPT might appear to end users.",
  },
  gemini: {
    measures:
      "How Google’s Generative Language API (Gemini) answers the same questions, with optional Google Search grounding when enabled in configuration.",
    doesNotMeasure:
      "Google AI Overviews in Google Search, traditional organic rankings, or results shown only inside the Google search results page.",
  },
};

export const FUTURE_MEASUREMENT_NOTE =
  "We may add separately verified Google Search / AI Overview measurement later; it is not part of the current API tests.";

export function customerFacingProviderList(): string {
  return "ChatGPT (OpenAI API) and Gemini (Google API)";
}

export function shortMeasurementDisclaimer(live: boolean): string {
  const mode = live
    ? "Live API responses"
    : "Simulated stub answers (development/demo — not real AI output)";
  return `${mode} from ${customerFacingProviderList()}. ${FUTURE_MEASUREMENT_NOTE}`;
}