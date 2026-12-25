# Architecture — TokenTrim by Meterline

TokenTrim is a free LLM cost optimizer for engineers and founders who picked a
model at launch and never revisited the bill. It turns a plain-English (or
manual) description of an LLM workload into a deterministic, source-traced
savings report, then captures the lead only after the user has seen value.

## Stack and why

- **Next.js 16 (App Router) + React 19 + TypeScript** — one deployable unit for
  the landing page, the two API routes, the shareable report page and its
  dynamic OG image. Server components keep secrets server-side by default;
  TypeScript makes the pricing catalogue and engine contracts checkable.
- **Tailwind CSS 4** — utility styling with no component-library weight; the
  lever chart is pure CSS bars, so there is no chart dependency to ship.
- **Zod** — runtime validation at every trust boundary (intake request, LLM
  output, lead submission). Types alone cannot validate an LLM.
- **Groq (`openai/gpt-oss-20b`)** for the one LLM job: extracting structured
  workload lines from plain English, with strict JSON-Schema output.
- **Supabase (Postgres/PostgREST) + Resend**, both free tier, reached with
  plain `fetch` — two tables and one email do not justify SDK dependencies.
- **Vitest + GitHub Actions** — lint, typecheck, tests and production build on
  every push to `main` (`.github/workflows/ci.yml`).

## System diagram

```mermaid
flowchart TD
    V[Visitor] -->|plain English| IB[IntakeBox]
    V -->|manual lines| WF[WorkloadForm<br/>localStorage persistence]
    IB -->|POST /api/intake| IA[Intake route<br/>rate limit + daily cap]
    IA -->|structured JSON| G[Groq gpt-oss-20b<br/>temp 0, 15s timeout]
    G --> Z[Zod re-validation<br/>catalogue ids, caps, fractions]
    Z -->|inferred fields marked| WF
    IA -.->|any failure: fallback| WF
    WF -->|confirmed lines| E[Deterministic engine<br/>src/lib/engine.ts]
    M[(models.ts<br/>official prices)] --> E
    E --> R[ResultsView<br/>headline, levers, top-3]
    R -->|email after value| LC[LeadCapture]
    LC -->|POST /api/leads| LA[Leads route<br/>rate limit, honeypot,<br/>server recomputation]
    LA --> S[(Supabase reports + leads<br/>RLS on, no public policies)]
    LA --> EM[Resend email<br/>report link]
    S --> RP[/r/id public report<br/>PII stripped/]
    RP --> OG[Dynamic OG / Twitter image<br/>next/og]
```

## Data flow: plain English to final report

1. The visitor describes the workload in words (≤2,000 chars) or fills the
   manual multi-line form. Form state persists in `localStorage`.
2. `POST /api/intake` rate-limits per IP (10/hour), enforces a hard daily
   extraction cap, then calls Groq with a strict JSON schema at temperature 0
   and a 15-second timeout. The reply is re-validated with Zod: model ids must
   exist in the priced catalogue, volumes/tokens are capped, shares must be
   0–1 fractions (percents are rejected, not silently rescaled).
3. Extracted lines fill the form with guessed fields marked
   "inferred — check this". No cost is calculated until the user reviews and
   confirms. Any failure — timeout, invalid output, cap hit, no API key —
   returns `{ fallback: true }` and the manual form, which does the same maths.
4. The deterministic engine (`analyseReport`) prices each line: current cost,
   then levers in a fixed waterfall — downgrade → caching → batch → routing →
   Meterline's flat 20% committed-capacity discount — each priced on what the
   previous lever left, so savings are never double-counted. Models are ranked
   by fully-levered cost, not list price. No LLM touches this maths.
5. Results show headline spend/saving, per-line breakdown with top-3 options,
   and a lever-contribution chart. Savings over $1,000/month surface the
   Meterline call; under $50/month the tool says "already efficient" and offers
   price-drop alerts instead of inventing savings.
6. Only now is email asked. `POST /api/leads` (5/hour/IP, 32 KB body cap,
   honeypot) recomputes totals server-side from the lines — client-sent savings
   are never trusted — stores report + lead in Supabase, and emails the link
   via Resend. The public `/r/[id]` page strips email, company, role and even
   workload labels, and renders a dynamic OG image with the savings figure.

## Bounding LLM cost and latency

One extraction costs roughly $0.0006 at list price (~1k input + ≤1.5k output
tokens on gpt-oss-20b). The daily cap (default 500 extractions,
`INTAKE_DAILY_CAP`) bounds worst case to ~$0.30/day, far under the brief's
$5/day ceiling; the per-IP limit (10/hour) stops one visitor burning the cap.
Input is capped at 2,000 characters and output at 1,500 tokens; the 15-second
timeout bounds latency, and every failure degrades to the manual form rather
than an error page. Counters are in-memory per instance — acceptable at
free-tier launch scale, and Groq's own free-tier limits backstop the cap.

## Decisions (trade-offs)

1. **Deterministic engine, LLM only for extraction.** An LLM doing arithmetic
   would be unverifiable and occasionally wrong in ways users cannot see.
   Extraction is where language understanding helps; pricing is where it hurts.
   Cost: the catalogue must be maintained by hand against official pages.
2. **Waterfall lever order over independent estimates.** Independent lever
   savings look bigger but double-count (caching savings on a model you just
   replaced are not real). The waterfall understates nothing and the lever
   chart sums exactly to the total saving — a test proves it.
3. **No invented discounts.** Models without published cache/batch pricing get
   zero saving from that lever (e.g. DeepSeek batch, Groq batch non-stacking).
   This understates some savings but keeps every number defensible in a sales
   call, which is the point of the tool.
4. **Plain `fetch` to Supabase/Resend instead of SDKs.** Fewer dependencies,
   smaller bundle, and the integration surface is two inserts, one select and
   one email POST. Cost: we hand-roll error handling the SDKs would give free.
5. **In-memory fallbacks instead of hard failure.** Without Supabase/Resend/
   Groq keys the app still runs end to end (reports in server memory, link
   shown on screen, `emailSent: false` stated honestly). This made the tool
   testable before accounts existed; the risk is someone mistaking the fallback
   for production, so the API response names which backend stored the record.
6. **Quality tiers as a floor, not a promise.** Tier placement (MODEL_TIERS.md)
   says a model *may* be good enough; the report says "meets your quality
   bar", never "same quality". A live spot-check (bonus feature) would close
   that gap, but shipping an uncapped one would break the cost ceiling.

## Handling 10,000 reports a day

10k reports/day is ~7/minute average, ~1/second at peak — small for the
stateless parts and mostly a state problem. The engine is pure CPU over 21
models and runs in the browser, so results cost the server nothing. What
changes: (1) rate-limit and daily-cap counters move from in-memory to a shared
store (Supabase table or Upstash Redis) so limits hold across instances;
(2) report reads (`/r/[id]`) get cached at the edge — reports are immutable,
so a long `Cache-Control` plus the OG image cache makes share traffic nearly
free; (3) email sends move to a queue so a Resend slowdown cannot block lead
capture; (4) Supabase free tier (500 MB) holds ~10k small JSON reports/day for
months, but leads need an index on `created_at` and a retention/archival job;
(5) intake becomes the real bottleneck and cost centre — at 10k extractions
the daily cap, not the infrastructure, is the product decision, and a cheaper
extraction model or a paid Groq tier is a deliberate, budgeted choice. Pricing
freshness also becomes a job: a scheduled check that flags when an official
pricing page changes, instead of a human re-reading six pages.
