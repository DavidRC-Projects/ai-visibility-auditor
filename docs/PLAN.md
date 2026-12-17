# Glassline — plan

*(Repo: `ai-visibility-auditor`; customer brand: **Glassline**.)*

## Product goal

Customers run a **free scan** (email + business details, no account), then optionally pay £19.99 for a full report with competitor opportunities, evidence, and PDF. Marketing emphasizes **GEO transparency** (methodology, limitations, privacy on the homepage).

## MVP status (built)

- Free scan API + results page, paid intake, accounts, Stripe Checkout, webhooks, full pipeline, PDF, optional Resend
- Homepage **transparency chapter** (About, pipeline, deliverables, methodology, sample report, limitations, privacy)
- Providers: OpenAI + Gemini APIs only (`src/lib/research/methodology.ts`)
- Default: `RESEARCH_MODE=stub`, `PAYMENTS_PROVIDER` configurable

### Not wired yet (product backlog)

- ~~`reports.free_scan_id` on checkout (upgrade path from free scan → paid)~~ **done**
- ~~Scheduled purge for expired `free_scans` rows (7-day `expires_at`)~~ **done** (same daily cron as reports)
- Standalone legal routes (Terms, etc.) — privacy/methodology live on homepage anchors only
- Optional services teased in UI (improvement plan, monitoring) — not built

## Hosting decision (recommended)

**Use Vercel Hobby now** at your expected volume (**~1–2 reports/week**). Move to **your own server** when you want unlimited run time, tighter ops control, or higher volume — **same app, same Supabase project, same env vars** (only URLs and webhooks change).

### Why this fits your volume

| Concern | Recommendation |
|---------|----------------|
| Monthly hosting cost | **$0** on Vercel Hobby + Supabase free tier |
| Stripe / email / AI APIs | Pay **only when used** (per checkout, per email, per live research call) |
| Long report pipeline | **Stub research + small crawls** usually finish within Hobby limits; see caveats below |
| HTTPS + deploys | Git push → preview/production; env vars in dashboard |
| Later migration | `npm run build && npm start` on your server; update `NEXT_PUBLIC_APP_URL` + Stripe webhook URL |

### Stack at a glance

| Layer | Now | Later (optional) |
|-------|-----|------------------|
| App | **Vercel** (`vercel.json`, `npm run vercel:deploy`) | Your Linux box / VPS |
| Database | **Supabase** (`junhvqjmrcavnmkudwzx`) | Same hosted project |
| Payments | Stripe Checkout + Dashboard webhook | Same |
| Background jobs | `PROCESS_REPORTS_INLINE=true` | **Inngest Cloud** or own server |
| Email | Resend when keys are set | Same |

### Vercel rollout (in order)

1. **Push** [DavidRC-Projects/ai-visibility-auditor](https://github.com/DavidRC-Projects/ai-visibility-auditor) to GitHub (if not already).
2. **Import** at [vercel.com/new](https://vercel.com/new) → Next.js → **add env vars before first deploy** (copy from [`.env.example`](../.env.example); see [VERCEL.md](./VERCEL.md)).
3. **Soft launch:** `PAYMENTS_PROVIDER=none`, `RESEARCH_MODE=stub`, `PROCESS_REPORTS_INLINE=true` — run one full report on production (dev skip payment).
4. **Fix app URL:** set `NEXT_PUBLIC_APP_URL` to `https://<project>.vercel.app` → **Redeploy**.
5. **Payments:** set `PAYMENTS_PROVIDER=stripe`, test keys, Stripe Dashboard webhook → `https://<project>.vercel.app/api/stripe/webhook`, `STRIPE_WEBHOOK_SECRET` → Redeploy.
6. **Verify:** `npm run smoke:prod -- https://<project>.vercel.app` and a test checkout.
7. **Optional:** Resend keys; custom domain in Vercel; `RESEARCH_MODE=live` when you accept API cost.

**CLI (optional):** `npm run vercel:link` then `npm run vercel:deploy` after `npx vercel@latest login`.

### Caveats on Vercel (inline pipeline)

Reports run after payment via `PROCESS_REPORTS_INLINE=true` and Next.js `after()` (see [`src/lib/pipeline/schedule.ts`](../src/lib/pipeline/schedule.ts)).

- **Hobby** serverless **duration limits** can cut off a **slow crawl** or **live** research. At 1–2 stub reports/week this is usually acceptable.
- **Mitigations (pick one when you see timeouts or before live research):**
  - Keep **`RESEARCH_MODE=stub`** and reasonable crawl limits (defaults).
  - Enable **Inngest**: `PROCESS_REPORTS_INLINE=false`, `INNGEST_EVENT_KEY` + `INNGEST_SIGNING_KEY`, sync app URL `https://<app>/api/inngest` in Inngest Cloud.
  - Move the app to **your own server** (no serverless timeout).

Webhook route sets `maxDuration` (see `app/api/stripe/webhook/route.ts`) so inline work has headroom on **Pro**; Hobby remains plan-capped.

### Why move to your server later

- Run the full pipeline without serverless time limits.
- Same `.env` shape: Supabase, Stripe, Resend, research keys.
- Point Stripe webhook and `NEXT_PUBLIC_APP_URL` at your domain.

## Billable services (enable when ready)

| Service | When |
|---------|------|
| Stripe live keys | Taking real payments |
| Resend + verified domain | Customer email at scale |
| `RESEARCH_MODE=live` + API keys | Real provider calls |
| Inngest Cloud | Reliable background jobs on Vercel |
| Supabase Pro | Outgrow free DB/egress |
| Vercel Pro | Longer function duration if staying inline on Vercel |

## Deploy docs

- **[Vercel setup](./VERCEL.md)** — env table, Stripe webhook, smoke test
- **[SEO and AI discovery](./SEO.md)** — sitemap, robots, `llms.txt`, Search Console

**Production URL (current):** [https://ai-visibility-auditor-five.vercel.app](https://ai-visibility-auditor-five.vercel.app)

---

## SEO and visibility (Google + AI) — do after current dev pass

Goal: make **Glassline** discoverable in Google Search and legible to AI crawlers/agents, without overclaiming rankings.

### Implemented in code (deployed with SEO release; redeploy after local commits catch up)

| Item | Location |
|------|----------|
| Homepage meta title/description, canonical, Open Graph, Twitter | `app/page.tsx`, `app/layout.tsx`, `src/lib/seo/seo-copy.ts` |
| `robots.txt` (allow `/`, block private/token routes) | `app/robots.ts` |
| `sitemap.xml` (homepage) | `app/sitemap.ts` |
| JSON-LD: Organization, WebSite, Service, FAQPage | `src/lib/seo/json-ld.ts`, `src/components/seo/json-ld.tsx` |
| `/llms.txt` + `rel="describedby"` in layout | `app/llms.txt/route.ts`, `src/lib/seo/llms-txt.ts` |
| Optional GSC verification meta | `GOOGLE_SITE_VERIFICATION` in Vercel (see `.env.example`) |
| Operator checklist | [docs/SEO.md](./SEO.md) |

**Note:** `llms.txt` helps some AI workflows; **Google Search does not use it for rankings.** On-page transparency + structured data are the main honest signals.

### Manual steps (you, in order)

1. **Vercel env:** set `NEXT_PUBLIC_APP_URL` to the exact production origin → **redeploy** (canonical URLs and sitemap depend on this).
3. **Deployment protection:** for real indexing, marketing site must be reachable by Googlebot (disable Vercel auth wall for public launch or allow crawlers per Vercel docs).
4. **[Google Search Console](https://search.google.com/search-console):** verify property → submit `https://<domain>/sitemap.xml` → request indexing for `/`.
5. **Optional:** [Bing Webmaster Tools](https://www.bing.com/webmasters) — import from GSC or verify separately.
6. **Supabase:** confirm migration **`0008_free_scans.sql`** applied in production.
7. **Live product truth:** set `RESEARCH_MODE=live` + OpenAI/Gemini keys when ready; Stripe env for real checkout (see [VERCEL.md](./VERCEL.md)).
8. **Smoke test** on production: free scan + paid report path (`npm run smoke:prod` if configured).
9. **Later SEO:** add `public/og-image.png` (1200×630) and wire `openGraph.images`; consider a `/guides/...` page for long-tail GEO queries.

---

## Suggested next engineering steps (after SEO deploy)

1. ~~Wire **free scan → paid** (`reports.free_scan_id`, prefill + Stripe metadata).~~ **done**
2. ~~**Cron** to delete expired `free_scans` past `expires_at`.~~ **done**
3. ~~**Readiness checks** in `/api/health` + `npm run smoke:prod -- <url> --strict`~~ **done** (set env in Vercel, then redeploy)
4. **`RESEARCH_MODE=live`** + `OPENAI_API_KEY` + `GEMINI_API_KEY` on Vercel → redeploy → `--strict` smoke
5. **Stripe:** `PAYMENTS_PROVIDER=stripe`, keys + webhook → redeploy → `--strict` smoke
6. Custom domain + update `NEXT_PUBLIC_APP_URL` and Stripe webhook again.