import { buildLlmsTxt } from "@/src/lib/seo/llms-txt";

export function GET(): Response {
  const body = buildLlmsTxt();
  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}