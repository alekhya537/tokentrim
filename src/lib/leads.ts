import { z } from "zod";
import { MODELS } from "./models";
import type { WorkloadLine } from "./types";

/**
 * Lead capture + shareable report payloads.
 *
 * Trust rules:
 * - The client sends workload lines, never totals. The server recomputes the
 *   report with the deterministic engine, so a tampered client cannot invent
 *   a savings figure for the public URL or the OG image.
 * - Email/company/role/spend-band live only on the private lead row. The
 *   public report (`/r/[id]`) is built from `publicLines()` below, which
 *   strips workload labels too (a label like "Acme support bot" would leak
 *   the company even with the company field removed).
 */

export const SPEND_BANDS = [
  "under-100",
  "100-1000",
  "1000-10000",
  "over-10000",
  "not-sure",
] as const;
export type SpendBand = (typeof SPEND_BANDS)[number];

export const SPEND_BAND_LABELS: Record<SpendBand, string> = {
  "under-100": "Under $100/mo",
  "100-1000": "$100–$1,000/mo",
  "1000-10000": "$1,000–$10,000/mo",
  "over-10000": "Over $10,000/mo",
  "not-sure": "Not sure",
};

const modelIds = MODELS.map((m) => m.id) as [string, ...string[]];

export const workloadLineSchema = z.object({
  id: z.string().trim().min(1).max(64),
  label: z.string().trim().max(80),
  modelId: z.enum(modelIds),
  requestsPerMonth: z.number().int().min(0).max(100_000_000),
  avgInputTokens: z.number().int().min(0).max(1_000_000),
  avgOutputTokens: z.number().int().min(0).max(1_000_000),
  taskType: z.enum([
    "chat",
    "classification",
    "summarisation",
    "code",
    "rag",
    "agentic",
  ]),
  quality: z.enum(["frontier", "good-enough", "cheapest"]),
  repeatedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
});

export const leadRequestSchema = z.object({
  email: z.email().trim().max(254),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  role: z.string().trim().max(80).optional().or(z.literal("")),
  spendBand: z.enum(SPEND_BANDS).optional(),
  // "price-drop" is the honest under-$50 signup from the results page.
  intent: z.enum(["save-report", "price-drop", "meterline-call"]).default("save-report"),
  lines: z.array(workloadLineSchema).min(1).max(6),
  // Honeypot: real users never see or fill this field; bots that fill every
  // input reveal themselves. Non-empty => silently drop (see route handler).
  website: z.string().max(200).optional().or(z.literal("")),
});

export type LeadRequest = z.infer<typeof leadRequestSchema>;

export interface StoredReport {
  id: string;
  createdAt: string;
  /** PII-stripped workload lines; safe to render publicly. */
  lines: WorkloadLine[];
}

export interface StoredLead {
  reportId: string;
  email: string;
  company: string | null;
  role: string | null;
  spendBand: SpendBand | null;
  intent: LeadRequest["intent"];
  monthlySaving: number;
  currentMonthlyCost: number;
}

/** Strip anything identifying before a report becomes a public URL. */
export function publicLines(lines: WorkloadLine[]): WorkloadLine[] {
  return lines.map((line, i) => ({
    ...line,
    id: `line-${i + 1}`,
    label: "",
  }));
}

const ID_ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";

/** Short, unguessable-enough public id (12 chars ≈ 62 bits from crypto RNG). */
export function newReportId(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => ID_ALPHABET[b % ID_ALPHABET.length]).join("");
}

export const REPORT_ID_PATTERN = /^[a-z0-9]{12}$/;
