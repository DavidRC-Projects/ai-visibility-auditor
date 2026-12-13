import {
  ProviderPermanentError,
  ProviderRetryableError,
  type NormalizedCitation,
  type ResearchProvider,
  type ResearchProviderInput,
  type ProviderResult,
} from "./types";

export function createGeminiProvider(): ResearchProvider {
  return {
    name: "gemini",
    isConfigured: () => Boolean(process.env.GEMINI_API_KEY?.trim()),
    async runQuery(input: ResearchProviderInput): Promise<ProviderResult> {
      const apiKey = process.env.GEMINI_API_KEY?.trim();
      if (!apiKey) {
        throw new ProviderPermanentError("GEMINI_API_KEY is not configured");
      }

      const model =
        process.env.GEMINI_RESEARCH_MODEL?.trim() || "gemini-2.0-flash";
      const useGrounding = process.env.GEMINI_RESEARCH_GROUNDING !== "false";

      const locationHint = input.location
        ? ` Focus on ${input.location}.`
        : "";

      const tools = useGrounding ? [{ google_search: {} }] : undefined;

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${input.query}${locationHint}` }] }],
          ...(tools ? { tools } : {}),
        }),
      });

      if (response.status === 429 || response.status >= 500) {
        throw new ProviderRetryableError(`Gemini HTTP ${response.status}`);
      }

      const payload = (await response.json()) as Record<string, unknown>;
      if (!response.ok) {
        throw new ProviderPermanentError(
          `Gemini error: ${JSON.stringify(payload)}`,
        );
      }

      const answerText = extractGeminiText(payload);
      const citations = extractGeminiCitations(payload);

      return {
        answerText: answerText || "(No text in Gemini response)",
        raw: payload,
        citations,
        model,
        groundingEnabled: useGrounding,
        apiConfig: { endpoint: "generateContent", tools: tools ?? [] },
      };
    },
  };
}

function extractGeminiText(payload: Record<string, unknown>): string {
  const candidates = payload.candidates;
  if (!Array.isArray(candidates) || !candidates[0]) return "";
  const content = (candidates[0] as { content?: { parts?: { text?: string }[] } })
    .content;
  const parts = content?.parts ?? [];
  return parts.map((p) => p.text ?? "").join("\n");
}

function extractGeminiCitations(payload: Record<string, unknown>): NormalizedCitation[] {
  const citations: NormalizedCitation[] = [];
  const candidates = payload.candidates;
  if (!Array.isArray(candidates) || !candidates[0]) return citations;

  const meta = (candidates[0] as { groundingMetadata?: { groundingChunks?: unknown[] } })
    .groundingMetadata;
  const chunks = meta?.groundingChunks;
  if (!Array.isArray(chunks)) return citations;

  for (const chunk of chunks) {
    if (!chunk || typeof chunk !== "object") continue;
    const web = (chunk as { web?: { uri?: string; title?: string } }).web;
    if (web?.uri) {
      citations.push({
        url: web.uri,
        title: web.title ?? null,
        excerpt: null,
        raw: chunk,
      });
    }
  }
  return citations;
}