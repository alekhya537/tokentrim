import { NextRequest, NextResponse } from "next/server";
import {
  INTAKE_JSON_SCHEMA,
  INTAKE_SYSTEM_PROMPT,
  buildIntakeUserPrompt,
  intakeRequestSchema,
  parseIntakeResponse,
} from "@/lib/intake";

/**
 * Plain-English intake endpoint. Server-side only: the Groq key never reaches
 * the client bundle. Every failure path returns { fallback: true } with a
 * plain message, and the UI drops the user into the manual form — the tool
 * must work with the AI turned off.
 *
 * Abuse / cost bounds (brief: a visitor must not be able to run up more than
 * $5/day on the LLM key):
 * - Input capped at 2,000 characters (intakeRequestSchema).
 * - Per-IP rate limit: 10 extractions/hour.
 * - Hard daily cap: INTAKE_DAILY_CAP extractions/day (default 500). One
 *   extraction on openai/gpt-oss-20b costs roughly $0.0006 at list price
 *   (~1k input + up to 1.5k output tokens), so 500/day is ~$0.30/day worst
 *   case — well under the $5 ceiling. When the cap is hit, the endpoint
 *   returns the manual-form fallback instead of calling the LLM.
 * Counters are in-memory per server instance: good enough for a free-tier
 * launch, and the daily cap is also enforced by Groq's own free-tier limits.
 * A shared store (Supabase/Upstash) is the documented next step in
 * ARCHITECTURE.md if traffic grows.
 */

const RATE_LIMIT_PER_HOUR = 10;
const DAILY_CAP = Number(process.env.INTAKE_DAILY_CAP ?? 500);
const INTAKE_MODEL = process.env.GROQ_INTAKE_MODEL ?? "openai/gpt-oss-20b";
const TIMEOUT_MS = 15_000;

const hitsByIp = new Map<string, number[]>();
let dailyCount = 0;
let dailyWindowStart = Date.now();

function fallback(message: string, status: number) {
  return NextResponse.json({ fallback: true, message }, { status });
}

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hitsByIp.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  if (recent.length >= RATE_LIMIT_PER_HOUR) {
    hitsByIp.set(ip, recent);
    return true;
  }
  recent.push(now);
  hitsByIp.set(ip, recent);
  return false;
}

function dailyCapHit(): boolean {
  const now = Date.now();
  if (now - dailyWindowStart > 86_400_000) {
    dailyWindowStart = now;
    dailyCount = 0;
  }
  if (dailyCount >= DAILY_CAP) return true;
  dailyCount += 1;
  return false;
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fallback("That request could not be read. Use the form below instead.", 400);
  }

  const parsed = intakeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return fallback(
      "Describe your workload in a sentence or two (up to 2,000 characters), or use the form below.",
      400,
    );
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (rateLimited(ip)) {
    return fallback(
      "That is a lot of extractions in an hour. The manual form below still works.",
      429,
    );
  }
  if (dailyCapHit()) {
    return fallback(
      "The plain-English helper has hit today's free limit. The manual form below still works.",
      429,
    );
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return fallback(
      "The plain-English helper is not switched on yet. Use the form below — it does the same maths.",
      503,
    );
  }

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: INTAKE_MODEL,
        temperature: 0,
        max_completion_tokens: 1500,
        reasoning_effort: "low",
        messages: [
          { role: "system", content: INTAKE_SYSTEM_PROMPT },
          { role: "user", content: buildIntakeUserPrompt(parsed.data.description) },
        ],
        response_format: {
          type: "json_schema",
          json_schema: { name: "workload_intake", strict: true, schema: INTAKE_JSON_SCHEMA },
        },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (!response.ok) {
      return fallback(
        "The plain-English helper could not read that just now. Use the form below instead.",
        502,
      );
    }

    const completion = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = completion.choices?.[0]?.message?.content;
    if (!content) {
      return fallback(
        "The plain-English helper returned nothing usable. Use the form below instead.",
        502,
      );
    }

    // Schema-validate again in our own code; provider-side structured output
    // is not a substitute for checking ranges and catalogue membership.
    const extracted = parseIntakeResponse(content);
    return NextResponse.json(extracted);
  } catch {
    // Timeout, network error, or invalid LLM output: same graceful fallback.
    return fallback(
      "The plain-English helper could not read that just now. Use the form below instead.",
      502,
    );
  }
}
