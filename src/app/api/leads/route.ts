import { NextRequest, NextResponse } from "next/server";
import { analyseReport } from "@/lib/engine";
import { sendReportEmail } from "@/lib/email";
import {
  leadRequestSchema,
  newReportId,
  publicLines,
  type StoredLead,
  type StoredReport,
} from "@/lib/leads";
import { MODELS } from "@/lib/models";
import { clientIp, RateLimiter } from "@/lib/rate-limit";
import { saveReportAndLead } from "@/lib/store";

/**
 * Lead capture: save the report, store the lead, email the shareable link.
 * Asked for only after the user has seen their results (brief requirement).
 *
 * Abuse protection:
 * - Per-IP rate limit: 5 saves/hour (a real user saves once; retries fit).
 * - Body capped at 32 KB and every field length/range-capped by Zod.
 * - Honeypot field: bots that fill it get a fake success and nothing stored,
 *   so they cannot tell they were filtered.
 * - Totals are recomputed server-side from the workload lines; client-sent
 *   savings figures are never read, so the public report cannot be inflated.
 */

const MAX_BODY_BYTES = 32_768;
const limiter = new RateLimiter(5, 3_600_000);

export async function POST(request: NextRequest) {
  if (limiter.isLimited(clientIp(request.headers))) {
    return NextResponse.json(
      { error: "Too many saves from this connection. Try again in an hour." },
      { status: 429 },
    );
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "That request was too large." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "That request could not be read." }, { status: 400 });
  }

  const parsed = leadRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Check the email address and try again." },
      { status: 400 },
    );
  }
  const lead = parsed.data;

  // Honeypot tripped: pretend success, store nothing, email nobody.
  if (lead.website) {
    return NextResponse.json({ id: newReportId(), emailSent: false, storage: "memory" });
  }

  // Server-side recomputation: the only savings figure anyone sees.
  const result = analyseReport(lead.lines, MODELS);

  const report: StoredReport = {
    id: newReportId(),
    createdAt: new Date().toISOString(),
    lines: publicLines(lead.lines),
  };
  const storedLead: StoredLead = {
    reportId: report.id,
    email: lead.email,
    company: lead.company || null,
    role: lead.role || null,
    spendBand: lead.spendBand ?? null,
    intent: lead.intent,
    monthlySaving: result.monthlySaving,
    currentMonthlyCost: result.currentMonthlyCost,
  };

  let storage: string;
  try {
    storage = await saveReportAndLead(report, storedLead);
  } catch {
    return NextResponse.json(
      { error: "Saving failed just now. Your results are still on screen — try again in a minute." },
      { status: 502 },
    );
  }

  const reportUrl = `${request.nextUrl.origin}/r/${report.id}`;
  const emailSent = await sendReportEmail({
    to: lead.email,
    reportUrl,
    monthlySaving: result.monthlySaving,
    annualSaving: result.annualSaving,
    intent: lead.intent,
  });

  return NextResponse.json({
    id: report.id,
    url: reportUrl,
    emailSent,
    storage,
    monthlySaving: result.monthlySaving,
  });
}
