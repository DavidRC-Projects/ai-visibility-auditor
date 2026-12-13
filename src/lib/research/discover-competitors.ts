import "server-only";

import { createAdminClient } from "@/src/lib/supabase/admin";
import { getResearchExecutionMode } from "./providers/registry";
import {
  filterCompetitorCandidates,
  mapCompetitorToDbRow,
  type CompetitorCandidate,
} from "./competitor-rows";

export type { CompetitorCandidate };

type DiscoveryInput = {
  reportId: string;
  industry: string;
  location: string;
  serviceFocus: string | null;
  businessName: string;
  topicHeadings: string[];
};

function discoveryMode(): "openai" | "profile" {
  const explicit = process.env.COMPETITOR_DISCOVERY_MODE?.trim().toLowerCase();
  if (explicit === "openai" || explicit === "profile") {
    return explicit;
  }
  if (getResearchExecutionMode() === "stub") {
    return "profile";
  }
  return process.env.OPENAI_API_KEY?.trim() ? "openai" : "profile";
}

export async function discoverCompetitorsForReport(
  input: DiscoveryInput,
): Promise<number> {
  const mode = discoveryMode();
  const candidates =
    mode === "openai"
      ? await discoverWithOpenAi(input)
      : discoverFromProfileHeuristic(input);

  const admin = createAdminClient();
  await admin.from("competitors").delete().eq("report_id", input.reportId);

  const rows = filterCompetitorCandidates(candidates, input.businessName).map(
    (c) => mapCompetitorToDbRow(input.reportId, c),
  );

  if (rows.length === 0) {
    return 0;
  }

  const { error } = await admin.from("competitors").insert(rows);

  if (error) {
    throw new Error(`Failed to store competitors: ${error.message}`);
  }

  return rows.length;
}

function discoverFromProfileHeuristic(
  input: DiscoveryInput,
): CompetitorCandidate[] {
  const services = parseServices(input.serviceFocus, input.topicHeadings);
  const slots = Math.min(4, Math.max(2, services.length || 3));

  return Array.from({ length: slots }, (_, i) => {
    const service = services[i % services.length] ?? input.industry;
    return {
      businessName: `${input.location} ${service} provider ${i + 1} (placeholder)`,
      websiteUrl: null,
      location: input.location,
      services: [service],
      selectionReason: `Placeholder competitor for local ${service} in ${input.location}. Replace when live search grounding is enabled (Phase 3+).`,
      discoverySource: "profile_heuristic_placeholder",
      displayOrder: i + 1,
    };
  });
}

function parseServices(
  serviceFocus: string | null,
  topicHeadings: string[],
): string[] {
  const fromFocus =
    serviceFocus?.split(/[,;/]/).map((s) => s.trim()).filter(Boolean) ?? [];
  const fromHeadings = topicHeadings
    .filter((h) => h.length < 60)
    .slice(0, 5)
    .map((h) => h.trim());

  const combined = [...fromFocus, ...fromHeadings, "general services"];
  return [...new Set(combined.map((s) => s.toLowerCase()))].slice(0, 6);
}

async function discoverWithOpenAi(
  input: DiscoveryInput,
): Promise<CompetitorCandidate[]> {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    return discoverFromProfileHeuristic(input);
  }

  const model = process.env.OPENAI_COMPETITOR_MODEL?.trim() || "gpt-4o-mini";

  const prompt = `You help identify commercial competitors for a local/service business report.
Return JSON only: { "competitors": [ { "businessName", "websiteUrl" (or null), "location", "services": string[], "selectionReason" } ] }
Rules:
- 3 to 5 competitors
- Same industry (${input.industry}) and overlapping service area (${input.location})
- Real business names only if you are confident; otherwise return fewer items
- Exclude the customer business: ${input.businessName}
- No directories or national chains unless unavoidable
Service focus: ${input.serviceFocus ?? "unspecified"}`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: "Respond with valid JSON only." },
        { role: "user", content: prompt },
      ],
    }),
  });

  if (!response.ok) {
    console.warn("OpenAI competitor discovery failed", await response.text());
    return discoverFromProfileHeuristic(input);
  }

  const payload = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = payload.choices?.[0]?.message?.content;
  if (!content) {
    return discoverFromProfileHeuristic(input);
  }

  try {
    const parsed = JSON.parse(content) as {
      competitors?: {
        businessName: string;
        websiteUrl?: string | null;
        location?: string | null;
        services?: string[];
        selectionReason?: string;
      }[];
    };

    return (parsed.competitors ?? [])
      .filter(
        (c) =>
          c.businessName &&
          !c.businessName.toLowerCase().includes(input.businessName.toLowerCase()),
      )
      .slice(0, 5)
      .map((c, index) => ({
        businessName: c.businessName,
        websiteUrl: c.websiteUrl ?? null,
        location: c.location ?? input.location,
        services: c.services ?? [],
        selectionReason:
          c.selectionReason ??
          `Suggested competitor for ${input.industry} in ${input.location}.`,
        discoverySource: "openai_suggested",
        displayOrder: index + 1,
      }));
  } catch {
    return discoverFromProfileHeuristic(input);
  }
}