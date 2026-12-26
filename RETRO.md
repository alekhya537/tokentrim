# Retro

## 1. A decision you reversed during the week, and what changed your mind

On Day 1 I placed models into quality tiers mostly by their position in each
provider's lineup: flagship at the top, smallest model at the bottom, and the
rest spread in between. It felt reasonable because providers usually price in
roughly that order. On Day 2 I re-checked every placement against Artificial
Analysis index scores, and four placements were wrong. Gemini 3.5 Flash-Lite
(index 11.7) was sitting in my "efficient" tier, while Claude Haiku 5.5
(index 34.1) was down in "small" — the opposite of what the benchmarks said.
Qwen 3.8 27B and GPT-OSS 120B also moved down to small. I reversed those
placements and rewrote MODEL_TIERS.md so every tier claim carries a source
instead of my intuition. What changed my mind was seeing the actual numbers
side by side: lineup position is a marketing decision, not a quality measure,
and a cost tool that recommends a downgrade has to defend that recommendation
with evidence a user can check. The same lesson showed up in pricing — where
a provider publishes no cache or batch price, the engine now claims zero
saving rather than assuming a typical discount.

## 2. The hardest bug you hit, and how you found it

The hardest bug was on Day 3, wiring the shareable report. Two separate
failures appeared only at build and runtime, never in typecheck. First,
Next.js 16 cache components refused to prerender the database-backed
`/r/[id]` route until I explicitly opted that route out of prerendering; my
first suspicion was a broken data fetch, but the error was really about the
framework trying to render a per-report page at build time, when no report
exists yet. Second, the dynamic OG image renderer (Satori) rejected any div
whose text mixed plain strings and expressions unless the div was a flex
container, so the savings figure — the one thing the image exists to show —
kept breaking the render. I found both by running the production build and
then hitting the running server directly: saving a report, opening the public
page, checking the OG and Twitter images returned real PNGs, and confirming
the public page contained zero mentions of the test company name. The fix
that mattered most was process, not code: typecheck and lint passing proved
nothing about these paths, so every server route now gets exercised against
the running production server before I call it shipped.

## 3. How your intake prompt evolved

The first version of the intake prompt let the model return a free-text model
name. An input like the brief's example — "We run a support bot on a
GPT-4-class model, about 40k chats a month, long system prompt, and a nightly
job that tags 200k tickets" — produced a name the engine had nothing priced
to look up, so extraction "succeeded" and costing immediately failed. I fixed
that by forcing `modelId` to be an enum of the 21 catalogue ids in the priced
model list, with loose family mentions ("a GPT-4-class model", "Claude")
mapped to the closest current model and marked as inferred, so the user sees
and can correct the guess before any cost is calculated. The second break
was shares: asking for percentages because users talk in percents produced
mixed output, `0.7` on one line and `70` on the next, which would have meant
savings computed on a 7000% cache share. Shares are now fractions between 0
and 1 everywhere — said in the prompt, described in the field definitions,
and enforced by the Zod schema, with a unit test pinning the rejection.
Honestly, the prompt has not yet run against the live Groq API because the
account key is still pending, so this evolution comes from schema tests and
fallback-path testing, not live traffic; the first live extraction may force
another change, and PROMPTS.md will record it.

## 4. How you used AI coding tools

I used an AI coding assistant (Muse, which I call Bunty) heavily and openly,
as the brief allows: scaffolding the Next.js app, drafting the cost engine
and components, researching provider pricing pages, and drafting the
documents in this repo, with me directing the work, reviewing each day's
slice, and deciding scope. What I did not trust it with: the cost maths
itself, which is deterministic TypeScript with unit tests rather than model
output; any price, which had to trace to the provider's official pricing page
before it entered the catalogue; and the customer conversations, which must
be real and are still placeholders rather than invented text. One time it was
wrong: on Day 4 it told me the GitHub push was done when the push had
actually failed twice with connection resets and the commits were only local.
I caught it by checking the repository directly — the remote was behind
until a later push went through. That changed how I work with it: an external
step (push, deploy, submission) counts as done only after I have verified the
remote state myself, not when the tool reports success. Its Day 1 quality-tier
guesses were also wrong in both directions until benchmark scores replaced
them, which is the same lesson in a different form.

## 5. Self-rating (1–10)

- **Discipline: 7/10** — commits and build-log entries landed every day from
  Day 1, but account setup and deployment were left too late in the week.
- **Code quality: 7/10** — typed, tested (19 tests), and the engine is pure
  and deterministic, though some fallbacks exist only because backend keys
  are not wired yet.
- **Design sense: 6/10** — the results page leads with the headline numbers
  and an honest "already efficient" state, but it is clean rather than
  memorable.
- **Problem-solving: 7/10** — the double-counting waterfall and the
  schema-validated intake were the right shapes, found by testing failure
  paths rather than happy paths.
- **Product judgment: 7/10** — refusing to invent savings, prices, or
  customer quotes is the right call for a trust product, even where it makes
  the submission look less finished.

Overall, the pattern across all five is the same: the thinking and the code
held up well under testing, while the operational side — accounts, deployment,
and getting real users on calls during Christmas week — is where I lost time
and where I would start earlier next time.
