import { describe, expect, it } from "vitest";
import { parseIntakeResponse } from "./intake";
import { MODELS } from "./models";

// Fixtures shaped like real Groq structured-output responses for the brief's
// example: "We run a support bot on GPT-4-class models, about 40k chats a
// month, long system prompt, and a nightly job that tags 200k tickets."
const validLine = {
  label: "support bot",
  modelId: MODELS[0].id,
  requestsPerMonth: 40000,
  avgInputTokens: 3000,
  avgOutputTokens: 400,
  taskType: "chat",
  quality: "good-enough",
  repeatedPrefixShare: 0.7,
  batchableShare: 0,
  inferredFields: ["modelId", "avgInputTokens", "avgOutputTokens", "repeatedPrefixShare"],
};

describe("intake validation", () => {
  it("accepts a valid extraction and preserves inferred-field marking", () => {
    const parsed = parseIntakeResponse({
      lines: [
        validLine,
        {
          label: "nightly ticket tagging",
          modelId: MODELS[0].id,
          requestsPerMonth: 200000,
          avgInputTokens: 600,
          avgOutputTokens: 50,
          taskType: "classification",
          quality: "cheapest",
          repeatedPrefixShare: 0.3,
          batchableShare: 1,
          inferredFields: ["avgInputTokens", "avgOutputTokens"],
        },
      ],
    });
    expect(parsed.lines).toHaveLength(2);
    expect(parsed.lines[0].requestsPerMonth).toBe(40000);
    expect(parsed.lines[1].batchableShare).toBe(1);
    expect(parsed.inferred[parsed.lines[0].id]).toContain("modelId");
    expect(parsed.inferred[parsed.lines[0].id]).not.toContain("requestsPerMonth");
  });

  it("accepts a raw JSON string, as returned by the LLM API", () => {
    const parsed = parseIntakeResponse(JSON.stringify({ lines: [validLine] }));
    expect(parsed.lines[0].label).toBe("support bot");
  });

  it("rejects a hallucinated model id outside the priced catalogue", () => {
    expect(() =>
      parseIntakeResponse({ lines: [{ ...validLine, modelId: "gpt-4-turbo" }] }),
    ).toThrow();
  });

  it("rejects shares given as percents instead of fractions", () => {
    // The classic LLM slip: 70 meaning 70%. Must fail validation and fall back
    // to the manual form, never reach the engine as a 7000% caching share.
    expect(() =>
      parseIntakeResponse({ lines: [{ ...validLine, repeatedPrefixShare: 70 }] }),
    ).toThrow();
  });

  it("rejects absurd volumes and malformed output", () => {
    expect(() =>
      parseIntakeResponse({ lines: [{ ...validLine, requestsPerMonth: -5 }] }),
    ).toThrow();
    expect(() =>
      parseIntakeResponse({ lines: [{ ...validLine, requestsPerMonth: 10 ** 12 }] }),
    ).toThrow();
    expect(() => parseIntakeResponse({ lines: [] })).toThrow();
    expect(() => parseIntakeResponse("not json at all")).toThrow();
    expect(() => parseIntakeResponse({ answer: "about $500 a month" })).toThrow();
  });
});
