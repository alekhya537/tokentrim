# TokenTrim by Meterline

**Live URL:** _deployment pending (Vercel) — the app runs end to end locally
with `npm run dev`; this line is replaced with the deployed URL before
submission_

TokenTrim is a free LLM cost optimizer for engineers and founders who picked a
model at launch and never revisited the bill. Describe your workload — model,
volume, token sizes, task type — and it shows what you spend today, which
cheaper model meets your quality bar, and which prompt-caching, batch-pricing
and routing levers you are missing. Every price traces to the provider's
official pricing page (see [PRICING_SOURCES.md](PRICING_SOURCES.md)); the cost
math is deterministic code, never an LLM.

Built for the Meterline (fictional company) Web Development Intern assignment,
Round 1, December 2026.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # vitest unit tests (cost engine, intake validation)
npm run typecheck  # tsc --noEmit
npm run lint
npm run build
```

## Environment variables

Copy `.env.example` to `.env.local`. None are needed for the manual form and
cost engine; the plain-English intake, lead capture and email need:

| Variable | Used for |
|---|---|
| `GROQ_API_KEY` | Plain-English workload intake (server-side only) |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Storing reports and leads |
| `RESEND_API_KEY` | Transactional email with the report link |
| `RESEND_FROM` | Optional sender; default `onboarding@resend.dev` only delivers to the Resend account owner — verify a domain in Resend to email real users |
| `NEXT_PUBLIC_SITE_URL` | Optional public base URL for OG/metadata links |

No secret is ever exposed to the client bundle; all keys are read in server
route handlers only. Without Supabase/Resend keys the app still runs: reports
are kept in server memory (not durable) and the shareable link is shown
on screen instead of emailed — the API response states which happened.

Database setup: create a free Supabase project and run
[`supabase/schema.sql`](supabase/schema.sql) once in its SQL editor. Tables
have row-level security enabled with no public policies; only the
server-side service-role key can touch them.

## Deploy

Deployed on Vercel from the `main` branch. Set the environment variables above
in the Vercel project settings, then `vercel --prod` (or push to `main`).

## How it works

- `src/lib/engine.ts` — pure, deterministic cost engine. Levers apply in a
  fixed waterfall (downgrade → caching → batch → routing → Meterline 20%
  committed capacity), each priced on what the previous lever left, so savings
  are never double-counted.
- `src/lib/models.ts` — model catalogue with list prices copied from official
  pricing pages on 2026-12-22.
- `src/components/WorkloadForm.tsx` — multi-line workload input, persisted to
  localStorage, with inferred-field marking and review-before-costing.
- `src/lib/intake.ts` + `src/app/api/intake/route.ts` — plain-English intake
  via Groq structured outputs, Zod-validated, with manual-form fallback.
  Prompt and rationale in [PROMPTS.md](PROMPTS.md).
- `src/components/ResultsView.tsx` — headline numbers, lever chart, top-3
  model comparison per workload.
- `src/app/api/leads/route.ts` + `src/lib/store.ts` + `src/lib/email.ts` —
  lead capture after results, server-side recomputation (client totals are
  never trusted), Supabase storage, Resend email, per-IP rate limit and a
  honeypot field.
- `src/app/r/[id]/` — public shareable report (email/company/labels
  stripped) with a dynamically generated OG/Twitter image showing the
  savings figure.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the full design and trade-offs,
[BUILD_LOG.md](BUILD_LOG.md) for the day-by-day build, [TESTS.md](TESTS.md) for
the test suite, [PRICING_SOURCES.md](PRICING_SOURCES.md) and
[MODEL_TIERS.md](MODEL_TIERS.md) for pricing/tier evidence, [PROMPTS.md](PROMPTS.md)
for the intake prompt, and [GTM.md](GTM.md), [UNIT_ECONOMICS.md](UNIT_ECONOMICS.md),
[METRICS.md](METRICS.md) and [LANDING_COPY.md](LANDING_COPY.md) for the
go-to-market thinking, [RETRO.md](RETRO.md) for an honest reflection on the
week (including AI-tool disclosure), and
[CUSTOMER_CONVERSATIONS.md](CUSTOMER_CONVERSATIONS.md) for the customer
conversation notes.
