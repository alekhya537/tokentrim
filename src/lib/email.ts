/**
 * Transactional email via Resend's HTTP API (free tier), plain fetch, no SDK.
 * Server-side only.
 *
 * Failure is non-fatal by design: the report is already stored and the user
 * is shown the shareable link on screen, so a bounced/skipped email must not
 * turn a successful save into an error. The caller reports `emailSent`
 * honestly instead of promising an inbox copy that never left.
 *
 * Note on the default sender: Resend's shared `onboarding@resend.dev` sender
 * only delivers to the Resend account owner's own address. Sending to real
 * users needs a verified domain in Resend, then RESEND_FROM set to an
 * address on that domain (documented in README).
 */

export interface ReportEmail {
  to: string;
  reportUrl: string;
  monthlySaving: number;
  annualSaving: number;
  intent: "save-report" | "price-drop" | "meterline-call";
}

const usd = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

export async function sendReportEmail(email: ReportEmail): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return false;
  const from = process.env.RESEND_FROM ?? "TokenTrim <onboarding@resend.dev>";

  const subject =
    email.intent === "price-drop"
      ? "TokenTrim: we'll tell you when prices drop for your stack"
      : `Your TokenTrim report: ${usd(email.monthlySaving)}/month of savings found`;

  const text = [
    "Your TokenTrim report is saved.",
    "",
    `Potential saving: ${usd(email.monthlySaving)}/month (${usd(email.annualSaving)}/year),`,
    "priced from each provider's official pricing page — no LLM near the maths.",
    "",
    `View and share your report: ${email.reportUrl}`,
    "",
    "The public link shows models, volumes and savings only. Your email and",
    "company name are not on it.",
    "",
    "— TokenTrim by Meterline",
  ].join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [email.to], subject, text }),
      signal: AbortSignal.timeout(10_000),
    });
    return res.ok;
  } catch {
    return false;
  }
}
