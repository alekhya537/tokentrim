import { describe, expect, it } from "vitest";
import {
  leadRequestSchema,
  newReportId,
  publicLines,
  REPORT_ID_PATTERN,
} from "./leads";
import { RateLimiter } from "./rate-limit";
import type { WorkloadLine } from "./types";

const line: WorkloadLine = {
  id: "line-1",
  label: "Acme support bot",
  modelId: "claude-opus-5-6",
  requestsPerMonth: 40000,
  avgInputTokens: 3000,
  avgOutputTokens: 400,
  taskType: "chat",
  quality: "good-enough",
  repeatedPrefixShare: 0.6,
  batchableShare: 0,
};

describe("leadRequestSchema", () => {
  it("accepts a minimal valid lead (email + lines only)", () => {
    const parsed = leadRequestSchema.parse({
      email: "founder@example.com",
      lines: [line],
    });
    expect(parsed.intent).toBe("save-report");
  });

  it("rejects a bad email, unknown model and oversized company", () => {
    expect(
      leadRequestSchema.safeParse({ email: "not-an-email", lines: [line] }).success,
    ).toBe(false);
    expect(
      leadRequestSchema.safeParse({
        email: "a@example.com",
        lines: [{ ...line, modelId: "gpt-9000-ultra" }],
      }).success,
    ).toBe(false);
    expect(
      leadRequestSchema.safeParse({
        email: "a@example.com",
        company: "x".repeat(121),
        lines: [line],
      }).success,
    ).toBe(false);
  });

  it("rejects more than 6 workload lines and percent-style shares", () => {
    expect(
      leadRequestSchema.safeParse({
        email: "a@example.com",
        lines: Array.from({ length: 7 }, () => line),
      }).success,
    ).toBe(false);
    expect(
      leadRequestSchema.safeParse({
        email: "a@example.com",
        lines: [{ ...line, repeatedPrefixShare: 60 }],
      }).success,
    ).toBe(false);
  });
});

describe("publicLines (PII stripping)", () => {
  it("removes labels that could identify the company, keeps the maths inputs", () => {
    const [pub] = publicLines([line]);
    expect(pub.label).toBe("");
    expect(pub.id).toBe("line-1");
    expect(pub.modelId).toBe(line.modelId);
    expect(pub.requestsPerMonth).toBe(line.requestsPerMonth);
    expect(JSON.stringify(pub)).not.toContain("Acme");
  });
});

describe("newReportId", () => {
  it("matches the public URL pattern and does not repeat", () => {
    const ids = new Set(Array.from({ length: 200 }, () => newReportId()));
    expect(ids.size).toBe(200);
    for (const id of ids) expect(id).toMatch(REPORT_ID_PATTERN);
  });
});

describe("RateLimiter", () => {
  it("allows up to the limit per window, then blocks, then recovers", () => {
    const limiter = new RateLimiter(3, 60_000);
    const t0 = 1_000_000;
    expect(limiter.isLimited("1.2.3.4", t0)).toBe(false);
    expect(limiter.isLimited("1.2.3.4", t0 + 1)).toBe(false);
    expect(limiter.isLimited("1.2.3.4", t0 + 2)).toBe(false);
    expect(limiter.isLimited("1.2.3.4", t0 + 3)).toBe(true);
    // A different IP is unaffected; the same IP recovers after the window.
    expect(limiter.isLimited("5.6.7.8", t0 + 3)).toBe(false);
    expect(limiter.isLimited("1.2.3.4", t0 + 60_001)).toBe(false);
  });
});
