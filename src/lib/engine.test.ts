import { describe, expect, it } from "vitest";
import {
  analyseLine,
  analyseReport,
  baseMonthlyCost,
  costWithCaching,
  qualifies,
} from "./engine";
import { ModelPricing, WorkloadLine } from "./types";

// Fixture catalogue with round numbers so expected values can be checked by hand.
const frontier: ModelPricing = {
  id: "frontier-x",
  provider: "OpenAI",
  name: "Frontier X",
  tier: "frontier",
  inputPerM: 10,
  outputPerM: 30,
  cachedInputPerM: 1,
  batchDiscount: 0.5,
  sourceUrl: "https://example.com/pricing",
};
const strong: ModelPricing = {
  id: "strong-y",
  provider: "Anthropic",
  name: "Strong Y",
  tier: "strong",
  inputPerM: 3,
  outputPerM: 15,
  cachedInputPerM: 0.3,
  batchDiscount: 0.5,
  sourceUrl: "https://example.com/pricing",
};
const small: ModelPricing = {
  id: "small-z",
  provider: "Groq (open-weight)",
  name: "Small Z",
  tier: "small",
  inputPerM: 0.1,
  outputPerM: 0.1,
  sourceUrl: "https://example.com/pricing",
};
const catalogue = [frontier, strong, small];

const line: WorkloadLine = {
  id: "l1",
  label: "support bot",
  modelId: "frontier-x",
  requestsPerMonth: 100_000,
  avgInputTokens: 1_000,
  avgOutputTokens: 500,
  taskType: "chat",
  quality: "good-enough",
  repeatedPrefixShare: 0.5,
  batchableShare: 0.4,
};

describe("cost engine", () => {
  it("computes current monthly cost from list prices", () => {
    // input: 100k * 1k tok = 100M tok * $10/1M = $1000
    // output: 100k * 500 tok = 50M tok * $30/1M = $1500
    expect(baseMonthlyCost(line, frontier)).toBeCloseTo(2500);
  });

  it("recommends the cheapest qualifying model for the quality requirement", () => {
    const result = analyseLine(line, catalogue);
    // "good-enough" needs strong tier or above, so Small Z must not win
    // even though it is far cheaper.
    expect(result.recommended.model.id).toBe("strong-y");
    expect(result.topOptions.map((o) => o.model.id)).not.toContain("small-z");
  });

  it("never recommends below the quality floor", () => {
    expect(qualifies(small, { quality: "frontier", taskType: "chat" })).toBe(false);
    expect(qualifies(strong, { quality: "frontier", taskType: "chat" })).toBe(false);
    expect(qualifies(small, { quality: "cheapest", taskType: "classification" })).toBe(true);
    // Agentic work keeps an "efficient" floor even on "cheapest".
    expect(qualifies(small, { quality: "cheapest", taskType: "agentic" })).toBe(false);
  });

  it("prices caching on the repeated prefix only", () => {
    // Strong Y: 50M fresh input * $3 + 50M cached * $0.3 + 50M output * $15, all /1M
    // = 150 + 15 + 750 = 915
    expect(costWithCaching(line, strong)).toBeCloseTo(915);
    // A model with no published cache price gets no invented discount.
    expect(costWithCaching(line, small)).toBeCloseTo(baseMonthlyCost(line, small));
  });

  it("does not double-count levers: lever savings sum exactly to total saving", () => {
    const result = analyseLine(line, catalogue);
    const leverTotal =
      result.levers.downgrade +
      result.levers.caching +
      result.levers.batch +
      result.levers.routing +
      result.levers.meterline;
    expect(leverTotal).toBeCloseTo(result.monthlySaving, 6);
    expect(result.currentMonthlyCost - leverTotal).toBeCloseTo(
      result.optimisedMonthlyCost,
      6,
    );
    // Caching saving must be priced on the recommended model (Strong Y:
    // base 1050 -> cached 915 = 135), not on the current Frontier X
    // (which would wrongly claim 2500 -> 2050 = 450).
    expect(result.levers.caching).toBeCloseTo(135);
    // Batch applies after caching: 915 * (1 - 0.4*0.5) = 732, saving 183.
    expect(result.levers.batch).toBeCloseTo(183);
  });

  it("routes easy traffic only for frontier-locked lines", () => {
    const locked: WorkloadLine = { ...line, quality: "frontier", taskType: "classification" };
    const result = analyseLine(locked, catalogue);
    expect(result.recommended.model.id).toBe("frontier-x");
    expect(result.levers.downgrade).toBeCloseTo(0);
    expect(result.levers.routing).toBeGreaterThan(0);
    // And routing never makes the optimised cost worse than staying put.
    expect(result.optimisedMonthlyCost).toBeLessThan(result.currentMonthlyCost);
  });

  it("aggregates a multi-line report and annualises savings", () => {
    const second: WorkloadLine = {
      ...line,
      id: "l2",
      label: "nightly tagging",
      taskType: "classification",
      quality: "cheapest",
      batchableShare: 1,
    };
    const report = analyseReport([line, second], catalogue);
    expect(report.lines).toHaveLength(2);
    expect(report.annualSaving).toBeCloseTo(report.monthlySaving * 12);
    expect(report.currentMonthlyCost).toBeCloseTo(
      report.lines[0].currentMonthlyCost + report.lines[1].currentMonthlyCost,
    );
    // The cheapest classification line should land on the small model.
    expect(report.lines[1].recommended.model.id).toBe("small-z");
  });

  it("handles a zero-volume line without NaN or negative savings", () => {
    const empty: WorkloadLine = { ...line, requestsPerMonth: 0 };
    const result = analyseLine(empty, catalogue);
    expect(result.currentMonthlyCost).toBe(0);
    expect(result.monthlySaving).toBe(0);
    expect(Number.isNaN(result.optimisedMonthlyCost)).toBe(false);
  });
});
