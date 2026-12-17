# SEO and AI discovery (Glassline)

Technical setup in the repo:

| Asset | URL |
|-------|-----|
| Sitemap | `/sitemap.xml` |
| Robots | `/robots.txt` |
| LLM index | `/llms.txt` |
| Homepage JSON-LD | Organization, WebSite, Service, FAQPage |

Set **`NEXT_PUBLIC_APP_URL`** to your production origin (e.g. `https://ai-visibility-auditor-five.vercel.app`) and redeploy so canonical URLs, Open Graph, and sitemap entries are correct.

## Google Search

1. [Google Search Console](https://search.google.com/search-console): add the property for your production domain.
2. Verify ownership: add `GOOGLE_SITE_VERIFICATION` in Vercel (value from the HTML meta tag method) and redeploy, or use DNS verification.
3. Submit sitemap: `https://<your-domain>/sitemap.xml`.
4. Request indexing for the homepage after major content changes.
5. In GSC, check **Page indexing** and fix any “blocked by robots” or soft-404 issues on public routes only.

Private routes (`/reports/*`, `/scan/*`, `/account/*`, auth) are `noindex` or disallowed in `robots.txt` by design.

## Bing

[ Bing Webmaster Tools ](https://www.bing.com/webmasters): import from GSC or verify separately; submit the same sitemap URL.

## AI assistants (GEO for your own product)

- **`/llms.txt`**: concise markdown map of what Glassline does and anchor links into the homepage transparency sections. Useful for agents that support the format; it does not replace Google ranking signals.
- **Structured data**: FAQ and Service schema on the homepage helps Google understand offerings; keep copy aligned with [`src/lib/marketing/transparency.ts`](../src/lib/marketing/transparency.ts).
- **Transparency content**: the on-page About, methodology, and limitations sections are the human-readable source of truth models and search should cite. Keep them updated when the product changes.
- **Deployment protection**: if Vercel hides the site behind auth, crawlers cannot index it. Turn off protection for public launch or allowlisted bots per Vercel docs.

## Ongoing

- Use real `RESEARCH_MODE=live` in production so marketing claims match behaviour.
- Add a custom `public/og-image.png` (1200×630) when ready and wire `openGraph.images` in [`app/page.tsx`](../app/page.tsx).
- Consider a short public blog or `/guides/geo-for-local-business` route later for long-tail queries; the current MVP indexes the single marketing URL.