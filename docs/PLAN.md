# AI Visibility Auditor — plan

## Product goal

Customers run a **free scan** (email + business details, no account), then optionally pay £19.99 for a full report with competitor opportunities, evidence, and PDF.

## MVP status (built)

- Free scan API + results page, paid intake, accounts, Stripe Checkout, webhooks, full pipeline, PDF, optional Resend
- Providers: OpenAI + Gemini APIs only (`src/lib/research/methodology.ts`)
- Default: `RESEARCH_MODE=stub`, `PAYMENTS_PROVIDER` configurable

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