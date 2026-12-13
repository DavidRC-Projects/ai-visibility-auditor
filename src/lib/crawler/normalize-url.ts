const STRIP_QUERY_PARAMS = new Set([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "fbclid",
  "mc_cid",
  "mc_eid",
]);

export function normalizePageUrl(url: URL): string {
  const copy = new URL(url.toString());
  copy.hash = "";

  for (const key of [...copy.searchParams.keys()]) {
    if (key.startsWith("utm_") || STRIP_QUERY_PARAMS.has(key)) {
      copy.searchParams.delete(key);
    }
  }

  if (copy.pathname !== "/" && copy.pathname.endsWith("/")) {
    copy.pathname = copy.pathname.slice(0, -1);
  }

  copy.hostname = copy.hostname.toLowerCase();
  if (copy.hostname.startsWith("www.")) {
    copy.hostname = copy.hostname.slice(4);
  }

  return copy.toString();
}

export function pathPriorityScore(pathname: string): number {
  const path = pathname.toLowerCase();
  if (path === "/" || path === "") return 100;
  if (path.includes("about")) return 90;
  if (path.includes("service")) return 85;
  if (path.includes("contact")) return 80;
  if (path.includes("location") || path.includes("areas-we-cover")) return 75;
  if (path.includes("faq")) return 70;
  if (path.includes("blog") || path.includes("news")) return 40;
  return 50;
}