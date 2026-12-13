# AI Visibility Auditor

Next.js app for AI search visibility reports: intake, payment, crawl, provider tests, score, and PDF.

## MVP status

| Feature | Status |
|---------|--------|
| Guest intake + private status link | Done |
| Full pipeline (crawl → research → score → PDF) | Done (`RESEARCH_MODE=stub` by default) |
| Stripe Checkout £19.99 + webhooks | Done — enable `PAYMENTS_PROVIDER=stripe` |
| Email (Resend) | Done — optional `RESEND_*` keys |
| User accounts | Not in MVP |

## Local setup

1. `npm install`
2. Run migrations in Supabase SQL editor (in order): [`0001`](supabase/migrations/0001_intake.sql) → [`0005`](supabase/migrations/0005_report_results.sql) (skip any step whose tables already exist).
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
| `npm test` | Unit tests (69+) |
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

1. Migrations `0001`–`0005` on hosted Supabase  
2. Vercel env vars + `NEXT_PUBLIC_APP_URL`  
3. Stripe webhook on production URL  
4. Resend with verified domain (optional)  
5. Optional: `RESEARCH_MODE=live`; Inngest if reports timeout on Vercel  

## Later (billable / v2)

- Live AI research (`RESEARCH_MODE=live`, OpenAI/Gemini/Perplexity keys)
- OpenAI competitor discovery (`COMPETITOR_DISCOVERY_MODE=openai`)
- Customer accounts and report history