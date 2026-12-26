# Pricing Sources

Every price in the cost engine, copied from the provider's official pricing
page. All prices USD per 1M tokens, standard tier, short-context rates unless
noted. **Checked: 2026-12-22. Re-checked 2026-12-26** against the official
OpenAI, Anthropic, Google and Mistral pricing pages below: every catalogue
price for those four providers matched, no changes needed. DeepSeek and Groq
prices remain as checked on 2026-12-22.

## OpenAI
- GPT-6.3 Astra: input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
  - Prompt caching: $0.40 / 1M cache read; cache write $10.00 (30m) / $20.00 (12h) — same URL — checked 2026-12-22
  - Batch: 50% off — same URL — checked 2026-12-22
- GPT-6.2 Sol: input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
  - Prompt caching: $0.10 / 1M cache read; write $2.50 / $5.00 — same URL — checked 2026-12-22
- GPT-6.1 Terra: input $1.00 / output $5.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
  - Prompt caching: $0.05 / 1M cache read; write $1.25 / $2.50 — same URL — checked 2026-12-22
- GPT-6 Luna: input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-22
  - Prompt caching: $0.01 / 1M cache read; write $0.125 / $0.25 — same URL — checked 2026-12-22
- Note: above 272,000 input tokens, OpenAI doubles input/cache rates and charges 1.5× output for the full request. The engine uses short-context rates and says so; workloads with huge average prompts will be understated. Cache-write cost is not modelled yet (read-only caching saving) — see ARCHITECTURE.md trade-offs.

## Anthropic
- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
  - Prompt caching: $0.20 / 1M cache read; write $10 (5m) / $16 (1h) — same URL — checked 2026-12-22
  - Batch: 50% off — same URL — checked 2026-12-22
- Claude Opus 5.6: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
  - Prompt caching: $0.20 / 1M cache read; write $5 / $8 — same URL — checked 2026-12-22
- Claude Sonnet 5.6: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
  - Prompt caching: $0.10 / 1M cache read; write $2.50 / $4 — same URL — checked 2026-12-22
- Claude Haiku 5.5: input $0.10 / output $0.50 per 1M tokens (prompts up to 100,000 tokens) — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-22
  - Prompt caching: $0.01 / 1M cache read; write $0.125 / $0.20 — same URL — checked 2026-12-22
  - Note: over 100,000 prompt tokens Haiku 5.5 is $0.50 / $2.50 (cache read $0.05). Engine uses the ≤100k band.
- Model IDs and context windows: https://platform.claude.com/docs/en/models/overview — checked 2026-12-22

## Google (Gemini)
- Gemini 4 Carbon (`gemini-4-carbon`): input $4.00 / output $20.00 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
  - Prompt caching: $0.20 / 1M cached input (implicit caching) — same URL — checked 2026-12-22
  - Batch: 50% off ($2.00 / $10.00, cached $0.10) — same URL — checked 2026-12-22
- Gemini 4 Neon (`gemini-4-neon`): input $3.00 / output $15.00 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
  - Prompt caching: $0.15 / 1M cached input — same URL — checked 2026-12-22
- Gemini 4 Hydrogen (`gemini-4-hydrogen`): input $1.50 / output $7.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
  - Prompt caching: $0.075 / 1M cached input — same URL — checked 2026-12-22
  - Free tier available for this model.
- Gemini 3.5 Flash-Lite (`gemini-3.5-flash-lite`): input $0.30 / output $2.50 per 1M tokens — https://aistudio.google.com/docs/pricing — checked 2026-12-22
  - Prompt caching: $0.03 / 1M cached input (+ $1.00/1M tokens/hour storage, not modelled) — same URL — checked 2026-12-22
  - Batch: 50% off; free tier available.
- Note: output prices include thinking tokens. From 2027-01-12 Google will charge cache writes on Gemini 4 models at 1.25× input; not in effect during this assignment.

## Mistral
- Mistral Large 4 (`mistral-large-4`): input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
  - Prompt caching: $0.07 / 1M cached input — same URL — checked 2026-12-22
  - Batch: 50% off — https://mistral.ai/pricing/ (FAQ) — checked 2026-12-22
- Mistral 5 Flash (`mistral-5-flash`, public preview since 2026-12-17): input $0.21 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
  - Prompt caching: $0.025 / 1M cached input — same URL — checked 2026-12-22
- Mistral Small 4 (`mistral-small-2603`): input $0.15 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
  - No cached-input price listed, so the engine claims no caching saving for this model.
- Ministral 3 3B (`ministral-3b-2512`): input $0.1 / output $0.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-22
  - No cached-input price listed.
- Note: EU regional inference adds 10% (not modelled). No per-model free API tier is documented; Mistral's free plan covers its Studio/Vibe apps, not API tokens.

## DeepSeek
- DeepSeek V4 Pro (`deepseek-v4-pro`): input $1.32 (peak) / $0.66 (off-peak), output $3.96 / $1.98 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-22
  - Prompt caching: $0.044 (peak) / $0.022 (off-peak) per 1M cache-hit input tokens — same URL — checked 2026-12-22
- DeepSeek V4.1 Flash (`deepseek-flash`): input $0.30 (peak) / $0.15 (off-peak), output $1.20 / $0.60 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-22
  - Prompt caching: $0.006 (peak) / $0.003 (off-peak) per 1M cache-hit input tokens — same URL — checked 2026-12-22
- Notes: peak hours are 01:00–04:00 and 06:00–10:00 UTC, Mon–Fri (excl. Chinese public holidays); off-peak is half price. The engine uses **peak** prices so savings are never overstated for daytime traffic; off-peak scheduling is an extra lever we mention but do not price. DeepSeek lists only two API models — there is no separate mid-tier. **Batch discount: not published on the official pricing page, so none is claimed (UNVERIFIED).**

## Groq (hosted open-weight)
- GPT-OSS 120B (`openai/gpt-oss-120b`): input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/model/openai/gpt-oss-120b — checked 2026-12-22
  - Prompt caching: $0.17 / 1M cached input (50% cached-input discount) — https://console.groq.com/docs/prompt-caching — checked 2026-12-22
- GPT-OSS 20B (`openai/gpt-oss-20b`): input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/model/openai/gpt-oss-20b — checked 2026-12-22
  - Prompt caching: $0.09 / 1M cached input — https://console.groq.com/docs/prompt-caching — checked 2026-12-22
- Qwen 3.8 27B (`qwen/qwen3.8-27b`, preview): input $0.80 / output $4.00 per 1M tokens — https://console.groq.com/docs/model/qwen/qwen3.8-27b — checked 2026-12-22
  - No cached-input price listed.
- Batch: Groq offers 50% off via its Batch API — https://console.groq.com/docs/batch — checked 2026-12-22. **It does not stack with the caching discount**, so the engine does not claim Groq batch savings until it models non-stacking segments (TODO, Day 2).
- Note on Llama: Groq's hosted Llama chat models (`llama-3.3-70b-versatile`, `llama-3.1-8b-instant`) are now enterprise-only ("Contact Sales", no public price) and were shut down for free/developer tiers on 2026-08-16 — https://console.groq.com/docs/deprecations — checked 2026-12-22. Groq's recommended replacements are the GPT-OSS models above, which is why the open-weight slot uses GPT-OSS/Qwen instead of Llama. **Llama on Groq pricing: UNVERIFIED (not publicly listed).**
