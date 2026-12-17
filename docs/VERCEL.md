# Deploy to Vercel

Prerequisites: Supabase migrations `0001`–`0008` applied (includes `0008_free_scans.sql` for the free scan funnel), domain optional.

**Production (CLI-linked):** [https://ai-visibility-auditor-five.vercel.app](https://ai-visibility-auditor-five.vercel.app) — project `ai-visibility-auditor` on team `davidcarr1987-1138's projects`.

Repo wiring: [`vercel.json`](../vercel.json) (Next.js build, function `maxDuration` for webhook + Inngest). Local link metadata: `.vercel/project.json` (gitignored).

**Git auto-deploy:** If `vercel git connect` fails, connect the repo in Vercel → Project → **Settings → Git**. If deploys block on “commit author”, adjust [team collaboration](https://vercel.com/docs/deployments/troubleshoot-project-collaboration#team-configuration) or use `vercel redeploy <deployment-id> --environment production` after env changes.

## 1. Import project

1. [vercel.com/new](https://vercel.com/new) → Import **`DavidRC-Projects/ai-visibility-auditor`** (or your fork).
2. Framework: **Next.js** (auto-detected).
3. Build command: `npm run build` (default from `vercel.json`).
4. Do **not** deploy until environment variables are set (step 2).

Enable **Production** deploys from `main` (default when importing from GitHub).

## 2. Environment variables

In Vercel → Project → **Settings → Environment Variables**, add for **Production** (and Preview if you want).

Use [`.env.example`](../.env.example) as the checklist. Minimum for a working deploy:

| Variable | Example / notes |
|----------|-----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only — never expose client-side |
| `NEXT_PUBLIC_APP_URL` | Placeholder first; set to `https://your-project.vercel.app` after first deploy → **redeploy** |
| `PROCESS_REPORTS_INLINE` | `true` for MVP on Vercel Hobby |
| `PAYMENTS_PROVIDER` | `none` (soft launch) or `stripe` |
| `Strip_Key` or `STRIPE_SECRET_KEY` | `sk_test_…` or live when ready |
| `STRIPE_WEBHOOK_SECRET` | From Stripe Dashboard webhook (step 4) — not from `stripe listen` |
| `RESEARCH_MODE` | `stub` |
| `COMPETITOR_DISCOVERY_MODE` | `profile` |
| `RESEND_API_KEY` | Optional |
| `RESEND_FROM_EMAIL` | Optional |
| `CRON_SECRET` | Random secret; Vercel cron sends `Authorization: Bearer <CRON_SECRET>` to `/api/cron/purge-expired-reports` (purges expired **reports** and **free scans**) |

Copy values from local `.env.local`. **Do not** commit secrets to git.

**Inngest (optional, if reports timeout):**

| Variable | Notes |
|----------|--------|
| `PROCESS_REPORTS_INLINE` | `false` |
| `INNGEST_EVENT_KEY` | Inngest Cloud |
| `INNGEST_SIGNING_KEY` | Inngest Cloud |
| App sync URL | `https://<your-vercel-domain>/api/inngest` |

## 3. Deploy

**Git push (recommended):** push to `main` → Vercel auto-deploys.

**CLI:**

```bash
npx vercel@latest login
npm run vercel:link    # links this folder to the Vercel project
npm run vercel:deploy  # production deploy
npx vercel@latest env pull .env.local   # optional: sync dashboard → local
```

## 4. Stripe webhook (production)

Do **not** use `stripe listen` on Vercel.

1. Stripe Dashboard → **Developers → Webhooks** → Add endpoint.
2. URL: `https://<your-vercel-domain>/api/stripe/webhook`
3. Events:
   - `checkout.session.completed`
   - `checkout.session.async_payment_succeeded`
   - `checkout.session.async_payment_failed`
   - `checkout.session.expired`
   - `charge.refunded`
4. Copy **Signing secret** → Vercel env `STRIPE_WEBHOOK_SECRET` → Redeploy.

Local dev still uses `npm run stripe:listen` (same event list as Dashboard).

## 5. Smoke test

```bash
curl https://<your-vercel-domain>/api/health
# or
npm run smoke:prod -- https://<your-vercel-domain>
# Before live research or Stripe: add --strict (fails on /api/health readiness blockers)
```

Submit intake on production URL → pay (test mode) or dev skip (`PAYMENTS_PROVIDER=none`) → confirm report reaches **Complete**.

## 6. Local vs production Stripe

| | Local | Vercel |
|--|--------|--------|
| Webhooks | `npm run stripe:listen` | Dashboard webhook URL |
| App URL | `http://localhost:3000` | `https://….vercel.app` |

## Future: own server

See [PLAN.md](./PLAN.md). Run `npm run build && npm start` behind HTTPS; point Stripe webhook to your domain; keep Supabase hosted.