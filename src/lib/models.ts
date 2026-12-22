import { ModelPricing } from "./types";

/**
 * Model catalogue. Every price was copied from the provider's official
 * pricing page on 2026-12-22; see PRICING_SOURCES.md for URLs and notes
 * (long-context surcharges, peak/off-peak bands, preview status).
 * Quality tiers are justified in MODEL_TIERS.md.
 */
export const MODELS: ModelPricing[] = [
  // OpenAI — https://developers.openai.com/api/docs/pricing
  { id: "gpt-6.3-astra", provider: "OpenAI", name: "GPT-6.3 Astra", tier: "frontier", inputPerM: 8, outputPerM: 40, cachedInputPerM: 0.4, batchDiscount: 0.5, contextTokens: 1_050_000, sourceUrl: "https://developers.openai.com/api/docs/pricing" },
  { id: "gpt-6.2-sol", provider: "OpenAI", name: "GPT-6.2 Sol", tier: "strong", inputPerM: 2, outputPerM: 10, cachedInputPerM: 0.1, batchDiscount: 0.5, contextTokens: 1_050_000, sourceUrl: "https://developers.openai.com/api/docs/pricing" },
  { id: "gpt-6.1-terra", provider: "OpenAI", name: "GPT-6.1 Terra", tier: "efficient", inputPerM: 1, outputPerM: 5, cachedInputPerM: 0.05, batchDiscount: 0.5, contextTokens: 1_050_000, sourceUrl: "https://developers.openai.com/api/docs/pricing" },
  { id: "gpt-6-luna", provider: "OpenAI", name: "GPT-6 Luna", tier: "small", inputPerM: 0.1, outputPerM: 0.5, cachedInputPerM: 0.01, batchDiscount: 0.5, contextTokens: 1_050_000, sourceUrl: "https://developers.openai.com/api/docs/pricing" },

  // Anthropic — https://platform.claude.com/docs/en/about-claude/pricing
  { id: "claude-fable-5-2", provider: "Anthropic", name: "Claude Fable 5.2", tier: "frontier", inputPerM: 8, outputPerM: 40, cachedInputPerM: 0.2, batchDiscount: 0.5, contextTokens: 1_000_000, sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing" },
  { id: "claude-opus-5-6", provider: "Anthropic", name: "Claude Opus 5.6", tier: "frontier", inputPerM: 4, outputPerM: 20, cachedInputPerM: 0.2, batchDiscount: 0.5, contextTokens: 1_000_000, sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing" },
  { id: "claude-sonnet-5-6", provider: "Anthropic", name: "Claude Sonnet 5.6", tier: "strong", inputPerM: 2, outputPerM: 10, cachedInputPerM: 0.1, batchDiscount: 0.5, contextTokens: 1_000_000, sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing" },
  { id: "claude-haiku-5-5", provider: "Anthropic", name: "Claude Haiku 5.5", tier: "small", inputPerM: 0.1, outputPerM: 0.5, cachedInputPerM: 0.01, batchDiscount: 0.5, contextTokens: 1_000_000, sourceUrl: "https://platform.claude.com/docs/en/about-claude/pricing" },

  // Google — https://aistudio.google.com/docs/pricing
  { id: "gemini-4-carbon", provider: "Google", name: "Gemini 4 Carbon", tier: "frontier", inputPerM: 4, outputPerM: 20, cachedInputPerM: 0.2, batchDiscount: 0.5, contextTokens: 1_000_000, sourceUrl: "https://aistudio.google.com/docs/pricing" },
  { id: "gemini-4-neon", provider: "Google", name: "Gemini 4 Neon", tier: "frontier", inputPerM: 3, outputPerM: 15, cachedInputPerM: 0.15, batchDiscount: 0.5, contextTokens: 1_000_000, sourceUrl: "https://aistudio.google.com/docs/pricing" },
  { id: "gemini-4-hydrogen", provider: "Google", name: "Gemini 4 Hydrogen", tier: "strong", inputPerM: 1.5, outputPerM: 7.5, cachedInputPerM: 0.075, batchDiscount: 0.5, contextTokens: 1_000_000, sourceUrl: "https://aistudio.google.com/docs/pricing" },
  { id: "gemini-3.5-flash-lite", provider: "Google", name: "Gemini 3.5 Flash-Lite", tier: "efficient", inputPerM: 0.3, outputPerM: 2.5, cachedInputPerM: 0.03, batchDiscount: 0.5, sourceUrl: "https://aistudio.google.com/docs/pricing" },

  // Mistral — https://docs.mistral.ai/inference/pricing
  { id: "mistral-large-4", provider: "Mistral", name: "Mistral Large 4", tier: "efficient", inputPerM: 0.7, outputPerM: 2.1, cachedInputPerM: 0.07, batchDiscount: 0.5, contextTokens: 1_000_000, sourceUrl: "https://docs.mistral.ai/inference/pricing" },
  { id: "mistral-5-flash", provider: "Mistral", name: "Mistral 5 Flash (preview)", tier: "efficient", inputPerM: 0.21, outputPerM: 0.6, cachedInputPerM: 0.025, batchDiscount: 0.5, contextTokens: 1_000_000, sourceUrl: "https://docs.mistral.ai/inference/pricing" },
  { id: "mistral-small-2603", provider: "Mistral", name: "Mistral Small 4", tier: "small", inputPerM: 0.15, outputPerM: 0.6, batchDiscount: 0.5, contextTokens: 256_000, sourceUrl: "https://docs.mistral.ai/inference/pricing" },
  { id: "ministral-3b-2512", provider: "Mistral", name: "Ministral 3 (3B)", tier: "small", inputPerM: 0.1, outputPerM: 0.1, batchDiscount: 0.5, contextTokens: 256_000, sourceUrl: "https://docs.mistral.ai/inference/pricing" },

  // DeepSeek — https://api-docs.deepseek.com/quick_start/pricing/
  // Peak-hour list prices (01:00-04:00 & 06:00-10:00 UTC weekdays); off-peak is half.
  // No batch discount is published, so none is claimed.
  { id: "deepseek-v4-pro", provider: "DeepSeek", name: "DeepSeek V4 Pro", tier: "efficient", inputPerM: 1.32, outputPerM: 3.96, cachedInputPerM: 0.044, contextTokens: 1_000_000, sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/" },
  { id: "deepseek-flash", provider: "DeepSeek", name: "DeepSeek V4.1 Flash", tier: "efficient", inputPerM: 0.3, outputPerM: 1.2, cachedInputPerM: 0.006, contextTokens: 1_000_000, sourceUrl: "https://api-docs.deepseek.com/quick_start/pricing/" },

  // Groq (hosted open-weight) — https://console.groq.com/docs/models
  // Groq's batch discount does not stack with its caching discount, so batch
  // is not claimed here until the engine models non-stacking segments.
  { id: "openai/gpt-oss-120b", provider: "Groq (open-weight)", name: "GPT-OSS 120B on Groq", tier: "efficient", inputPerM: 0.33, outputPerM: 0.71, cachedInputPerM: 0.17, contextTokens: 131_072, sourceUrl: "https://console.groq.com/docs/model/openai/gpt-oss-120b" },
  { id: "openai/gpt-oss-20b", provider: "Groq (open-weight)", name: "GPT-OSS 20B on Groq", tier: "small", inputPerM: 0.17, outputPerM: 0.36, cachedInputPerM: 0.09, contextTokens: 131_072, sourceUrl: "https://console.groq.com/docs/model/openai/gpt-oss-20b" },
  { id: "qwen/qwen3.8-27b", provider: "Groq (open-weight)", name: "Qwen 3.8 27B on Groq (preview)", tier: "efficient", inputPerM: 0.8, outputPerM: 4, contextTokens: 131_072, sourceUrl: "https://console.groq.com/docs/model/qwen/qwen3.8-27b" },
];
