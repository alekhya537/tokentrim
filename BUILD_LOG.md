# Build Log

## Day 1 — 2026-12-22
**Hours worked:** 2
**Shipped today:** Read the full brief and planned the week around my Capgemini exam prep. Scaffolded Next.js + TypeScript + Tailwind, named the tool TokenTrim, researched current official pricing for all six providers (OpenAI, Anthropic, Google, Mistral, DeepSeek, Groq-hosted Llama) into PRICING_SOURCES.md, built the deterministic cost engine as pure TypeScript (downgrade → caching → batch → routing → Meterline waterfall so levers never double-count), wrote 8 unit tests including a no-double-counting proof, and stubbed the landing page with a multi-line workload form that persists to localStorage and shows live headline numbers.
**Learned:** Provider pricing pages move fast and cache/batch terms differ a lot per provider; several models have no published cache price, so the engine must treat "no published discount" as zero saving rather than assuming one. Also that the cheapest list price is not always cheapest after caching and batch levers, so options have to be ranked on fully-levered cost.
**Stuck on:** Nothing blocking yet. Deployment, backend and LLM intake need free-tier accounts (GitHub, Vercel, Supabase, Resend, Groq) which I will create before Day 3.
**Tomorrow:** Plain-English intake endpoint with schema validation and fallback, results page with lever chart and top-3 comparison, MODEL_TIERS.md with benchmark sources.
