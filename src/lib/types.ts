export type Provider =
  | "OpenAI"
  | "Anthropic"
  | "Google"
  | "Mistral"
  | "DeepSeek"
  | "Groq (open-weight)";

/** Quality tiers, strongest first. Placement evidence lives in MODEL_TIERS.md. */
export type QualityTier = "frontier" | "strong" | "efficient" | "small";

export const TIER_RANK: Record<QualityTier, number> = {
  frontier: 4,
  strong: 3,
  efficient: 2,
  small: 1,
};

export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type QualityRequirement = "frontier" | "good-enough" | "cheapest";

export interface ModelPricing {
  id: string;
  provider: Provider;
  name: string;
  tier: QualityTier;
  /** USD per 1M input tokens (list price). */
  inputPerM: number;
  /** USD per 1M output tokens (list price). */
  outputPerM: number;
  /** USD per 1M cached-prefix input tokens read, if the provider offers prompt caching. */
  cachedInputPerM?: number;
  /** Batch API discount as a fraction (0.5 = 50% off), if offered. */
  batchDiscount?: number;
  contextTokens?: number;
  /** Official pricing page this row was copied from. See PRICING_SOURCES.md. */
  sourceUrl: string;
}

export interface WorkloadLine {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  quality: QualityRequirement;
  /** 0..1 share of input tokens that are a repeated prefix (system prompt / shared context). */
  repeatedPrefixShare: number;
  /** 0..1 share of requests that can wait up to 24h (batch-eligible). */
  batchableShare: number;
}

export interface LeverBreakdown {
  /** Saving from moving to the cheapest qualifying model, before other levers. */
  downgrade: number;
  /** Extra saving from caching the repeated prefix on the *recommended* model. */
  caching: number;
  /** Extra saving from batch pricing on the batchable share, after caching. */
  batch: number;
  /** Extra saving from routing easy requests to a small model (frontier-locked lines only). */
  routing: number;
  /** Extra saving from Meterline committed capacity (flat 20% off the optimised remainder). */
  meterline: number;
}

export interface ModelOption {
  model: ModelPricing;
  monthlyCost: number;
  reason: string;
}

export interface LineResult {
  line: WorkloadLine;
  currentModel: ModelPricing;
  currentMonthlyCost: number;
  recommended: ModelOption;
  topOptions: ModelOption[];
  optimisedMonthlyCost: number;
  monthlySaving: number;
  levers: LeverBreakdown;
  recommendationReason: string;
}

export interface ReportResult {
  lines: LineResult[];
  currentMonthlyCost: number;
  optimisedMonthlyCost: number;
  monthlySaving: number;
  annualSaving: number;
  levers: LeverBreakdown;
}
