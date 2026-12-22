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
- **GPT-6.2 Sol** — OpenAI: "our go-to model for everyday work… price-performance balance," i.e. explicitly below Astra. Judgment call: no index score captured yet (TODO Day 2 re-check).
- **Gemini 4 Hydrogen** — smallest Gemini 4 model; placed strong on family positioning (1M context, reasoning line). Judgment call, same TODO.

## Efficient
- **DeepSeek V4.1 Flash** — 38 on the index, top permissively-licensed open-weights model in v5.1 (https://artificialanalysis.ai/models/deepseek-v4-1-flash).
- **Mistral 5 Flash (preview)** — 37–40 on the index, leading open-weights model; "up 14 points from Mistral Large 4" (https://artificialanalysis.ai/articles/mistral-5-flash-and-nano).
- **DeepSeek V4 Pro** — LMArena Oct 2026 snapshot 1451, above V4 Flash (1432) at that time; but the December V4.1 Flash update may have overtaken it. Placed efficient alongside Flash; price, not assumed quality, separates them in recommendations.
- **Mistral Large 4** — 26 on the index (high). GA flagship for Mistral, but well below frontier models overall, so "efficient" in cross-provider terms.
- **GPT-6.1 Terra** — OpenAI's mid option between Sol and Luna. Judgment call by lineup position.
- **Gemini 3.5 Flash-Lite** — Google's cheapest current model; placed efficient (not small) because of its 1M-class context and Flash lineage. Judgment call.
- **GPT-OSS 120B on Groq** — LMArena Oct 2026 snapshot 1365, below DeepSeek's models; OpenAI's flagship open-weight model.
- **Qwen 3.8 27B on Groq (preview)** — judgment call by size/price; no index score captured yet.

## Small
- **GPT-6 Luna** — OpenAI: "our most efficient model for focused, high-volume tasks."
- **Claude Haiku 5.5** — Anthropic: "for high-volume, latency-sensitive tasks," fastest in the family.
- **Mistral Small 4** and **Ministral 3 (3B)** — Mistral's small/edge line; 3B parameter count for Ministral.
- **GPT-OSS 20B on Groq** — Groq's compact open-weight model, recommended replacement for Llama 3.1 8B.

## Where I had to use judgment
Index scores were not captured for every model on Day 1 (Sol, Hydrogen, Terra,
Flash-Lite, Qwen 3.8 27B). Those placements follow each provider's own lineup
positioning and will be re-checked against Artificial Analysis on Day 2; any
change will be noted here and in BUILD_LOG.md. Tier boundaries are a modelling
choice, not a law of nature — the results page always shows the top 3 options
so users can override the engine's pick.
