# Glassline

GEO visibility reports for local and service businesses (repo: `ai-visibility-auditor`).

Next.js app for **free scan → paid AI visibility reports**: crawl, OpenAI + Gemini API tests, opportunity analysis, and PDF.

## Product status

| Feature | Status |
|---------|--------|
| Free scan (email + website, no account) | Done — `POST /api/free-scan`, `/scan/[token]` |
| Paid report £19.99 | Done — sign-in, Stripe or dev skip |
| Providers | OpenAI + Gemini only (see `src/lib/research/methodology.ts`) |
| Full pipeline (crawl → research → opportunities → PDF) | Done (`RESEARCH_MODE=stub` by default) |
| User accounts + My reports (30-day retention) | Done |
| Email (Resend) | Optional `RESEND_*` keys |

## Local setup

1. `npm install`
2. Run migrations in Supabase SQL editor (in order): [`0001`](supabase/migrations/0001_intake.sql) → [`0008`](supabase/migrations/0008_free_scans.sql) (skip steps whose objects already exist).
3. Copy `.env.example` → `.env.local` and set Supabase URL + keys.
4. `npm run smoke` — checks env (start `npm run dev` for health check).
5. `npm run dev` → [http://localhost:3000](http://localhost:3000)

### Run a report without paying (default)

```env
PAYMENTS_PROVIDER=none
RESEARCH_MODE=stub
```

Submit the form → open `/reports/…` → **Start report (dev)** → wait for **Complete** → **Download PDF**.

### Run with Stripe test checkout

```env
PAYMENTS_PROVIDER=stripe
Strip_Key=sk_test_…   # or STRIPE_SECRET_KEY
STRIPE_WEBHOOK_SECRET=whsec_…
```

Terminal 1: `npm run dev`  
Terminal 2: `npm run stripe:listen` (copy `whsec_…` if it changes, restart dev)

Submit form → pay with `4242 4242 4242 4242` → pipeline runs automatically.

Automated checks (dev running): `npm run test:stripe-payment`

By default `PROCESS_REPORTS_INLINE=true` (no Inngest dev server). For Inngest Cloud: `INNGEST_EVENT_KEY`, `PROCESS_REPORTS_INLINE=false`, `npx inngest-cli@latest dev`.

## Email (Resend)

```env
RESEND_API_KEY=re_...
RESEND_FROM_EMAIL="AI Visibility <onboarding@resend.dev>"
```

Test: `npm run test:resend -- you@example.com`

Emails: intake link, payment received, report ready (+ PDF). Without Resend, customers bookmark the status page.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Development server |
| `npm test` | Unit tests |
| `npm run build` | Production build |
| `npm run smoke` | Env + health pre-flight |
| `npm run db:migrate` | Apply SQL migrations (needs `SUPABASE_DB_PASSWORD`) |
| `npm run stripe:listen` | Forward Stripe webhooks locally |
| `npm run test:stripe-checkout` | Create a test Checkout session |
| `npm run test:stripe-payment` | Simulate paid webhook E2E |
| `npm run test:resend` | Send test email |
| `npm run phase4` / `complete-report` | Terminal pipeline helpers |

## Hosting plan

**Now (~1–2 reports/week):** [Vercel Hobby](docs/VERCEL.md) (free) + hosted Supabase.  
**Later:** your own server — same app (`npm start`), no Supabase move required.

Full rationale: [docs/PLAN.md](docs/PLAN.md).

### Deploy to Vercel (quick)

1. Push repo to GitHub and import at [vercel.com/new](https://vercel.com/new).
2. Add env vars from `.env.example` (see [docs/VERCEL.md](docs/VERCEL.md)).
3. Deploy → set `NEXT_PUBLIC_APP_URL` to your `*.vercel.app` URL → redeploy.
4. Stripe Dashboard webhook → `https://<app>/api/stripe/webhook` (not `stripe listen`).

CLI: `npx vercel@latest login` → `npm run vercel:link` → `npm run vercel:deploy`  
Prod check: `npm run smoke:prod -- https://your-app.vercel.app`

## Production checklist

1. Migrations `0001`–`0008` on hosted Supabase  
2. Vercel env vars + `NEXT_PUBLIC_APP_URL`  
3. Stripe: set `STRIPE_SECRET_KEY` (or `Strip_Key`) + `PAYMENTS_PROVIDER=stripe` + webhook on production URL  
4. Resend with verified domain (optional)  
5. Optional: `RESEARCH_MODE=live` with `OPENAI_API_KEY` and `GEMINI_API_KEY`; Inngest if jobs timeout on Vercel  

## Later (not in scope yet)

- Google AI Overviews / Search Console measurement (separate from Gemini API)
- Social visibility, monitoring subscriptions, implementation services