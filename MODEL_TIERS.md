# Model Tiers

How models are grouped into quality tiers, and the public evidence for each
placement. Tiers decide which models the engine may recommend for a given
quality requirement:

- **frontier** — may serve "must stay frontier" workloads
- **strong** — may serve "good enough is fine" and above
- **efficient** — may serve "cheapest that works", including code/agentic
- **small** — may serve "cheapest that works" for chat, classification,
  summarisation and RAG only (code/agentic keep an "efficient" floor, because
  small models fail those tasks often enough that retries eat the saving)

Primary source: Artificial Analysis Intelligence Index v5.1 (2026-12-21),
https://artificialanalysis.ai/articles/artificial-analysis-intelligence-index-v5-1
and https://artificialanalysis.ai/models — checked 2026-12-22.
Secondary: LMArena text leaderboard, https://cn.arena.ai/leaderboard/chat/text
— checked 2026-12-22. Provider positioning quotes are from the official
pricing/model pages in PRICING_SOURCES.md.

## Frontier
- **Claude Opus 5.6** — #1 on Artificial Analysis Intelligence Index v5.1 (65). Anthropic: "start with Claude Opus 5.6 for most workloads."
- **Claude Fable 5.2** — ~62 on the same index; #6 on LMArena (1506±7). Anthropic positions it for "demanding reasoning and long-horizon agentic work."
- **GPT-6.3 Astra** — ~61 on the index; #1 on LMArena (1552±10). OpenAI: "our flagship model for your hardest projects."
- **Gemini 4 Neon** — 59 on the index (xhigh), near the top overall.
- **Gemini 4 Carbon** — 55 on the index (high); Google: "our most capable reasoning model." Placed frontier on provider positioning + index score, though Neon scores higher — noted honestly rather than hidden.

## Strong
- **Claude Sonnet 5.6** — 59 on the index, just below the frontier group; Anthropic: "the best combination of speed and intelligence." Borderline frontier; placed strong because Anthropic itself positions Opus above it.
- **GPT-6.2 Sol** — 54 on Artificial Analysis Intelligence Index v5.1 (checked 2026-12-23 via OpenRouter's AA-sourced comparison, https://openrouter.ai/compare/openai/gpt-6.1-terra/openai/gpt-6.2-sol), below Astra's ~61; OpenAI: "our go-to model for everyday work… price-performance balance."
- **Gemini 4 Hydrogen** — 50 on the index v5.1 at xhigh (https://artificialanalysis.ai/models/gemini-4-hydrogen, checked 2026-12-23), below Neon/Carbon; smallest Gemini 4 model, placed strong. Note: Google released Gemini Helium on 2026-12-18 as Hydrogen's replacement at the same $1.50/$7.50 price (55 on v5.1); catalogue swap is on the Day 5 pricing re-check list, once confirmed on Google's official pricing page.

## Efficient
- **DeepSeek V4.1 Flash** — 38 on the index, top permissively-licensed open-weights model in v5.1 (https://artificialanalysis.ai/models/deepseek-v4-1-flash).
- **Mistral 5 Flash (preview)** — 37–40 on the index, leading open-weights model; "up 14 points from Mistral Large 4" (https://artificialanalysis.ai/articles/mistral-5-flash-and-nano).
- **DeepSeek V4 Pro** — LMArena Oct 2026 snapshot 1451, above V4 Flash (1432) at that time; but the December V4.1 Flash update may have overtaken it. Placed efficient alongside Flash; price, not assumed quality, separates them in recommendations.
- **Mistral Large 4** — 26 on the index (high). GA flagship for Mistral, but well below frontier models overall, so "efficient" in cross-provider terms.
- **GPT-6.1 Terra** — 47 on the index v5.1 (same OpenRouter/AA source as Sol, checked 2026-12-23), between Sol (54) and Luna; OpenAI's mid option.
- **Claude Haiku 5.5** — 34.1 on the index v5.1 (checked 2026-12-23), in line with Mistral 5 Flash (36.7) and DeepSeek V4.1 Flash (38), so it sits in efficient despite Anthropic's "high-volume, latency-sensitive" positioning. Moved up from small on Day 2 (see re-check below); at $0.10/$0.50 it is usually the cheapest efficient option, which is exactly the recommendation users want surfaced.

## Small
- **GPT-6 Luna** — OpenAI: "our most efficient model for focused, high-volume tasks."
- **Mistral Small 4** and **Ministral 3 (3B)** — Mistral's small/edge line; 3B parameter count for Ministral.
- **GPT-OSS 20B on Groq** — Groq's compact open-weight model, recommended replacement for Llama 3.1 8B.
- **Gemini 3.5 Flash-Lite** — 11.7 on the index (checked 2026-12-23), far below the efficient group; Google's cheapest current model. Moved down from efficient on Day 2.
- **GPT-OSS 120B on Groq** — single-figure/low-teens on the index v5 (checked 2026-12-23), despite LMArena Oct 2026 snapshot 1365; OpenAI's flagship open-weight model, but AA's agentic/coding-heavy index is the better proxy for the code/agentic floor. Moved down from efficient on Day 2.
- **Qwen 3.8 27B on Groq (preview)** — 20 on the index at xhigh (checked 2026-12-23), below Mistral Large 4 (24.4, the weakest efficient model). Moved down from efficient on Day 2.

## Day 2 re-check (2026-12-23)

Day 1 left five placements as judgment calls with no captured index score.
Re-checking them against Artificial Analysis Intelligence Index v5.1 changed
four placements, which is the system working as intended:

- GPT-6.2 Sol 54 and Gemini 4 Hydrogen 50 confirm **strong**; GPT-6.1 Terra 47
  confirms **efficient**.
- Gemini 3.5 Flash-Lite (11.7), Qwen 3.8 27B (20) and GPT-OSS 120B
  (single-figure/low-teens) moved **efficient → small**: they no longer qualify
  for code/agentic lines even at "cheapest that works".
- Claude Haiku 5.5 (34.1) moved **small → efficient**, alongside Mistral 5
  Flash (36.7) and DeepSeek V4.1 Flash (38).

Rough score bands that fall out of this: frontier ≳55, strong ~50–54,
efficient ~24–47, small <24 — with GPT-6 Luna (24, kept small on OpenAI's
"focused, high-volume tasks" positioning) as the noted borderline case.

## Where I had to use judgment

Tier boundaries are a modelling choice, not a law of nature — the results page
always shows the top 3 options so users can override the engine's pick. Scores
are read at each model's best reasoning setting; a user running a model at low
effort gets less than the tier implies. The index is also one composite
(agentic/coding/science-heavy); for pure classification a "small" model may be
plenty, which is why the quality requirement is the user's choice, not ours.
