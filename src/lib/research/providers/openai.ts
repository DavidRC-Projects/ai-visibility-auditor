import {
  ProviderPermanentError,
  ProviderRetryableError,
  type ResearchProvider,
  type ResearchProviderInput,
  type ProviderResult,
  type NormalizedCitation,
} from "./types";

function parseOpenAiCitations(raw: unknown): NormalizedCitation[] {
  const citations: NormalizedCitation[] = [];
  if (!raw || typeof raw !== "object") return citations;

  const record = raw as Record<string, unknown>;
  const output = record.output;
  if (!Array.isArray(output)) return citations;

  for (const item of output) {
    if (!item || typeof item !== "object") continue;
    const content = (item as { content?: unknown }).content;
    if (!Array.isArray(content)) continue;
    for (const block of content) {
      if (!block || typeof block !== "object") continue;
      const annotations = (block as { annotations?: unknown }).annotations;
      if (!Array.isArray(annotations)) continue;
      for (const ann of annotations) {
        if (!ann || typeof ann !== "object") continue;
        const a = ann as { url?: string; title?: string };
        if (a.url) {
          citations.push({
            url: a.url,
            title: a.title ?? null,
            excerpt: null,
            raw: ann,
          });
        }
      }
    }
  }

  return citations;
}

export function createOpenAiProvider(): ResearchProvider {
  return {
    name: "openai",
    isConfigured: () => Boolean(process.env.OPENAI_API_KEY?.trim()),
    async runQuery(input: ResearchProviderInput): Promise<ProviderResult> {
      const apiKey = process.env.OPENAI_API_KEY?.trim();
      if (!apiKey) {
        throw new ProviderPermanentError("OPENAI_API_KEY is not configured");
      }

      const model =
        process.env.OPENAI_RESEARCH_MODEL?.trim() || "gpt-4o-mini";
      const useGrounding = process.env.OPENAI_RESEARCH_GROUNDING !== "false";

      const locationHint = input.location
        ? ` The customer is interested in results relevant to ${input.location}.`
        : "";

      const body: Record<string, unknown> = {
        model,
        input: `${input.query}${locationHint}`,
      };

      if (useGrounding) {
        body.tools = [{ type: "web_search_preview" }];
      }

      const response = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      if (response.status === 429 || response.status >= 500) {
        throw new ProviderRetryableError(`OpenAI HTTP ${response.status}`);
      }

      const payload = (await response.json()) as Record<string, unknown>;
      if (!response.ok) {
        throw new ProviderPermanentError(
          `OpenAI error: ${JSON.stringify(payload)}`,
        );
      }

      const answerText =
        typeof payload.output_text === "string"
          ? payload.output_text
          : extractOutputText(payload);

      return {
        answerText: answerText || "(No text in OpenAI response)",
        raw: payload,
        citations: parseOpenAiCitations(payload),
        model,
        groundingEnabled: useGrounding,
        apiConfig: { endpoint: "responses", tools: body.tools ?? [] },
        usage: parseUsage(payload),
      };
    },
  };
}

function extractOutputText(payload: Record<string, unknown>): string {
  const output = payload.output;
  if (!Array.isArray(output)) return "";
  const chunks: string[] = [];
  for (const item of output) {
    if (!item || typeof item !== "object") continue;
    const content = (item as { content?: unknown }).content;
    if (!Array.isArray(content)) continue;
    for (const block of content) {
      if (!block || typeof block !== "object") continue;
      const text = (block as { text?: string }).text;
      if (text) chunks.push(text);
    }
  }
  return chunks.join("\n");
}

function parseUsage(payload: Record<string, unknown>) {
  const usage = payload.usage as
    | { input_tokens?: number; output_tokens?: number }
    | undefined;
  if (!usage) return undefined;
  return {
    inputTokens: usage.input_tokens,
    outputTokens: usage.output_tokens,
  };
}