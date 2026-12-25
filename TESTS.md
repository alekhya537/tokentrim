# Tests

Run everything with:

```bash
npm test            # vitest run — all suites below
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
npm run build       # production build
```

GitHub Actions (`.github/workflows/ci.yml`) runs `npm ci`, lint, typecheck,
tests and build on every push to `main` and every pull request.

19 tests in 3 files. The brief asks for at least 8: at least 5 on the cost
engine (including one proving levers are not double-counted) and at least 2 on
validating LLM output. This suite has 8 engine tests and 5 intake-validation
tests, plus lead/abuse-protection coverage.

## `src/lib/engine.test.ts` — deterministic cost engine (8 tests)

| Test | What it covers |
|---|---|
| computes current monthly cost from list prices | Input/output token maths against per-1M list prices |
| recommends the cheapest qualifying model for the quality requirement | Downgrade picks the cheapest model meeting the tier floor |
| never recommends below the quality floor | "Must stay frontier" lines are never downgraded below frontier |
| prices caching on the repeated prefix only | Only the repeated-prefix share gets the cache-read price |
| does not double-count levers: lever savings sum exactly to total saving | Downgrade + caching + batch + routing + Meterline = total saving, exactly |
| routes easy traffic only for frontier-locked lines | Routing lever applies only when no downgrade was taken |
| aggregates a multi-line report and annualises savings | Report totals across lines; annual = monthly × 12 |
| handles a zero-volume line without NaN or negative savings | Degenerate input stays finite and non-negative |

## `src/lib/intake.test.ts` — LLM output validation (5 tests)

| Test | What it covers |
|---|---|
| accepts a valid extraction and preserves inferred-field marking | Happy path; guessed fields stay marked for user review |
| accepts a raw JSON string, as returned by the LLM API | The exact shape the Groq endpoint returns |
| rejects a hallucinated model id outside the priced catalogue | The LLM cannot invent a model the engine cannot price |
| rejects shares given as percents instead of fractions | `60` instead of `0.6` is rejected, not silently rescaled |
| rejects absurd volumes and malformed output | Caps on requests/tokens; non-JSON and wrong-shape output fail safe |

## `src/lib/leads.test.ts` — lead capture and abuse protection (6 tests)

| Test | What it covers |
|---|---|
| accepts a minimal valid lead (email + lines only) | Optional company/role/spend band really are optional |
| rejects a bad email, unknown model and oversized company | Field-level caps on the public endpoint |
| rejects more than 6 workload lines and percent-style shares | Same fraction rule as intake, on the lead path |
| removes labels that could identify the company, keeps the maths inputs | Public report PII stripping (`publicLines`) |
| matches the public URL pattern and does not repeat | Report ids are 12-char, URL-safe and unique |
| allows up to the limit per window, then blocks, then recovers | The shared per-IP rate limiter used by both API routes |

## What is not covered (honestly)

No end-to-end browser tests yet; the lead → public report → OG image flow was
verified manually against the production server on Day 3 (shareable URL
returned, zero company mentions on the public page, OG/Twitter PNGs served,
6th save in an hour returns 429, bad email returns 400). The live Groq
extraction path is covered by validation tests and fallback tests, but its
first live run waits on the API key — see BUILD_LOG.md.
