import {
  LeverBreakdown,
  LineResult,
  ModelOption,
  ModelPricing,
  QualityRequirement,
  ReportResult,
  TIER_RANK,
  TaskType,
  WorkloadLine,
} from "./types";

/**
 * Deterministic cost engine. No LLM anywhere near the math: every number here
 * is arithmetic over published per-token prices (see PRICING_SOURCES.md).
 *
 * Lever order (and why): downgrade -> caching -> batch -> routing -> Meterline.
 * Each lever is priced on the cost structure left by the previous one, so the
 * same dollar can never be "saved" twice. In particular, caching savings are
 * computed on the *recommended* model's cache price, not the current model's,
 * and routing only applies to frontier-locked lines where no downgrade was
 * taken. Meterline's flat 20% committed-capacity discount (per the brief)
 * applies last, to whatever spend remains.
 */

export const METERLINE_DISCOUNT = 0.2;

/**
 * Share of requests assumed "easy" enough to route to a small model when the
 * main model must stay frontier. Classification/extraction traffic is mostly
 * routine; agentic traffic rarely is. Stated openly so users can disagree.
 */
export const ROUTABLE_EASY_SHARE: Record<TaskType, number> = {
  classification: 0.8,
  summarisation: 0.6,
  chat: 0.5,
  rag: 0.5,
  code: 0.3,
  agentic: 0.2,
};

/** Minimum quality tier a model needs for a given quality requirement. */
export function requiredTierRank(quality: QualityRequirement): number {
  switch (quality) {
    case "frontier":
      return TIER_RANK.frontier;
    case "good-enough":
      return TIER_RANK.strong;
    case "cheapest":
      return TIER_RANK.small;
  }
}

/**
 * Tasks where dropping below "strong" is risky even if the user picked
 * "cheapest that works" — we still honour their choice, but the floor for
 * agentic/code work is "efficient", because small models fail these tasks
 * often enough that the retry cost eats the saving. Documented in
 * MODEL_TIERS.md.
 */
export function taskTierFloor(task: TaskType): number {
  return task === "agentic" || task === "code"
    ? TIER_RANK.efficient
    : TIER_RANK.small;
}

export function qualifies(
  model: ModelPricing,
  line: Pick<WorkloadLine, "quality" | "taskType">,
): boolean {
  const floor = Math.max(
    requiredTierRank(line.quality),
    line.quality === "cheapest" ? taskTierFloor(line.taskType) : TIER_RANK.small,
  );
  return TIER_RANK[model.tier] >= floor;
}

/** Plain list-price monthly cost of running a line on a model. No levers. */
export function baseMonthlyCost(line: WorkloadLine, model: ModelPricing): number {
  const inputCost =
    (line.requestsPerMonth * line.avgInputTokens * model.inputPerM) / 1_000_000;
  const outputCost =
    (line.requestsPerMonth * line.avgOutputTokens * model.outputPerM) / 1_000_000;
  return inputCost + outputCost;
}

/**
 * Cost after prompt caching: the repeated-prefix share of input tokens is
 * billed at the model's cache-read price. Models without published cache
 * pricing get no caching saving (we never invent a discount).
 */
export function costWithCaching(line: WorkloadLine, model: ModelPricing): number {
  if (model.cachedInputPerM === undefined || line.repeatedPrefixShare <= 0) {
    return baseMonthlyCost(line, model);
  }
  const prefixTokens =
    line.requestsPerMonth * line.avgInputTokens * line.repeatedPrefixShare;
  const freshTokens =
    line.requestsPerMonth * line.avgInputTokens * (1 - line.repeatedPrefixShare);
  const inputCost =
    (freshTokens * model.inputPerM + prefixTokens * model.cachedInputPerM) /
    1_000_000;
  const outputCost =
    (line.requestsPerMonth * line.avgOutputTokens * model.outputPerM) / 1_000_000;
  return inputCost + outputCost;
}

/**
 * Cost after batch pricing: the batchable share of requests is discounted by
 * the model's published batch discount. Applied to the post-caching cost, so
 * a cached token inside a batch job is discounted once, not twice.
 */
export function costWithCachingAndBatch(
  line: WorkloadLine,
  model: ModelPricing,
): number {
  const cached = costWithCaching(line, model);
  if (!model.batchDiscount || line.batchableShare <= 0) return cached;
  return cached * (1 - line.batchableShare * model.batchDiscount);
}

function optionReason(model: ModelPricing, line: WorkloadLine): string {
  return `${model.name} (${model.provider}) is a ${model.tier}-tier model that meets the "${line.quality}" requirement for ${line.taskType} work at $${model.inputPerM}/$${model.outputPerM} per 1M input/output tokens.`;
}

export function analyseLine(
  line: WorkloadLine,
  catalogue: ModelPricing[],
): LineResult {
  const currentModel = catalogue.find((m) => m.id === line.modelId);
  if (!currentModel) throw new Error(`Unknown model id: ${line.modelId}`);

  const currentMonthlyCost = baseMonthlyCost(line, currentModel);

  // Rank every qualifying model by its fully-levered cost (caching + batch),
  // because the cheapest list price is not always the cheapest after levers.
  const options: ModelOption[] = catalogue
    .filter((m) => qualifies(m, line))
    .map((model) => ({
      model,
      monthlyCost: costWithCachingAndBatch(line, model),
      reason: optionReason(model, line),
    }))
    .sort((a, b) => a.monthlyCost - b.monthlyCost);

  const topOptions = options.slice(0, 3);
  const recommended = topOptions[0];

  // Waterfall: each lever priced on what the previous levers left behind.
  const afterDowngrade = baseMonthlyCost(line, recommended.model);
  const afterCaching = costWithCaching(line, recommended.model);
  const afterBatch = costWithCachingAndBatch(line, recommended.model);

  // Routing only when the line is frontier-locked (no downgrade taken):
  // send the easy share to the cheapest small/efficient model instead.
  let afterRouting = afterBatch;
  if (line.quality === "frontier") {
    const easyShare = ROUTABLE_EASY_SHARE[line.taskType];
    const smallModel = catalogue
      .filter((m) => TIER_RANK[m.tier] <= TIER_RANK.efficient)
      .sort((a, b) => baseMonthlyCost(line, a) - baseMonthlyCost(line, b))[0];
    if (smallModel && smallModel.id !== recommended.model.id) {
      const routedLine: WorkloadLine = {
        ...line,
        requestsPerMonth: line.requestsPerMonth * easyShare,
      };
      const keptLine: WorkloadLine = {
        ...line,
        requestsPerMonth: line.requestsPerMonth * (1 - easyShare),
      };
      afterRouting =
        costWithCachingAndBatch(keptLine, recommended.model) +
        costWithCachingAndBatch(routedLine, smallModel);
      // Routing must never make things worse; if it does, don't recommend it.
      if (afterRouting > afterBatch) afterRouting = afterBatch;
    }
  }

  const optimisedMonthlyCost = afterRouting * (1 - METERLINE_DISCOUNT);

  const levers: LeverBreakdown = {
    downgrade: currentMonthlyCost - afterDowngrade,
    caching: afterDowngrade - afterCaching,
    batch: afterCaching - afterBatch,
    routing: afterBatch - afterRouting,
    meterline: afterRouting - optimisedMonthlyCost,
  };

  const monthlySaving = currentMonthlyCost - optimisedMonthlyCost;
  const recommendationReason =
    recommended.model.id === currentModel.id
      ? `Stay on ${currentModel.name}: it is already the cheapest model that meets your quality bar; savings come from caching, batch and committed capacity instead.`
      : `Move ${line.label || line.taskType} from ${currentModel.name} to ${recommended.model.name}: same quality tier requirement, lower per-token price.`;

  return {
    line,
    currentModel,
    currentMonthlyCost,
    recommended,
    topOptions,
    optimisedMonthlyCost,
    monthlySaving,
    levers,
    recommendationReason,
  };
}

export function analyseReport(
  lines: WorkloadLine[],
  catalogue: ModelPricing[],
): ReportResult {
  const results = lines.map((line) => analyseLine(line, catalogue));
  const sum = (pick: (r: LineResult) => number) =>
    results.reduce((total, r) => total + pick(r), 0);
  const monthlySaving = sum((r) => r.monthlySaving);
  return {
    lines: results,
    currentMonthlyCost: sum((r) => r.currentMonthlyCost),
    optimisedMonthlyCost: sum((r) => r.optimisedMonthlyCost),
    monthlySaving,
    annualSaving: monthlySaving * 12,
    levers: {
      downgrade: sum((r) => r.levers.downgrade),
      caching: sum((r) => r.levers.caching),
      batch: sum((r) => r.levers.batch),
      routing: sum((r) => r.levers.routing),
      meterline: sum((r) => r.levers.meterline),
    },
  };
}
