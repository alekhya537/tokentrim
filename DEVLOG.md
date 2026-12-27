# Devlog — TokenTrim by Meterline

A short technical companion to BUILD_LOG.md (which has the day-by-day record).

## Stack and why

Next.js 16 + TypeScript + Tailwind 4, Zod for validation, Vitest for tests.
One framework for landing page, form, API routes, shareable report pages and
dynamic OG images kept the whole product deployable as a single free-tier
Vercel project with no separate backend to operate.

## Decisions that mattered

- **Deterministic cost engine, LLM only for intake.** All money maths is pure
  TypeScript (`src/lib/engine.ts`): model downgrade to the cheapest model
  meeting the quality floor, then prompt caching, batch pricing, routing for
  frontier-locked lines, then Meterline's flat 20% committed-capacity
  discount — each lever priced on what the previous one left, so no dollar is
  counted twice. A unit test proves the no-double-counting property.
- **Catalogue-only intake.** The plain-English intake forces the LLM to emit
  model IDs from the fixed catalogue via strict structured output, then Zod
  re-validates everything server-side. Inferred fields are marked in the UI
  and nothing is costed until the user confirms. Any LLM failure falls back
  to the manual form with a clear message; the tool works with AI off.
- **Abuse bounds.** Per-IP rate limits and a hard daily cap on LLM extractions
  keep worst-case LLM spend around $0.30/day, well under the $5 ceiling.
  Lead submissions are recomputed server-side so a tampered client cannot
  inflate the public savings figure.
- **Privacy on share links.** The public `/r/[id]` report strips email,
  company, role and workload labels; the OG image shows only the savings.

## Known issues / honest gaps

- Supabase, Resend and Groq keys were not provisioned before the deadline, so
  the deployed app runs the documented in-memory fallbacks: reports and share
  links work, but lead email delivery is honestly reported as not sent, and
  live LLM intake is untested against a real Groq key (fallback paths are
  tested). Wiring the three free-tier keys is a config change, not a code
  change.
- DeepSeek batch pricing and Groq-hosted Llama pricing could not be verified
  on official pages, so they are not claimed in the catalogue.
- Customer conversations did not land in time; see CUSTOMER_CONVERSATIONS.md
  for the honest outreach record.
- CI was red on the Day 5 commit because `layout.tsx` used Next's generated
  `LayoutProps` type, absent on a fresh checkout. Fixed on Day 6 with an
  explicit prop type and verified from a clean state; CI is green on the
  latest commits.
