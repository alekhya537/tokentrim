import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ResultsView from "@/components/ResultsView";
import { analyseReport } from "@/lib/engine";
import { REPORT_ID_PATTERN } from "@/lib/leads";
import { MODELS } from "@/lib/models";
import { getReport } from "@/lib/store";

// Report data is per-request (database lookup); never prerender.
export const instant = false;

/**
 * Public shareable report. Renders only the PII-stripped lines stored at
 * save time (no email, company, role or workload labels), recomputed with
 * the deterministic engine so the page can never disagree with the maths.
 * The OG/Twitter image is generated per-report in opengraph-image.tsx.
 */

const usd = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

async function loadReport(id: string) {
  if (!REPORT_ID_PATTERN.test(id)) return null;
  return getReport(id);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const stored = await loadReport(id);
  if (!stored) return { title: "Report not found — TokenTrim by Meterline" };
  const report = analyseReport(stored.lines, MODELS);
  const title = `We could save ${usd(report.monthlySaving)}/month on LLM APIs — TokenTrim`;
  const description = `Current spend ${usd(report.currentMonthlyCost)}/month, optimised ${usd(report.optimisedMonthlyCost)}/month (${usd(report.annualSaving)}/year saved). Every price traced to the provider's official pricing page.`;
  return {
    title,
    description,
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function PublicReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const stored = await loadReport(id);
  if (!stored) notFound();
  const report = analyseReport(stored.lines, MODELS);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
          TokenTrim by Meterline — shared report
        </p>
        <h1 className="mt-2 text-4xl font-bold leading-tight sm:text-5xl">
          {usd(report.monthlySaving)}/month of LLM spend, found.
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-neutral-600 dark:text-neutral-400">
          Someone ran their workload through TokenTrim. Models, volumes and
          savings are public; who they are is not. Prices checked against each
          provider&apos;s official pricing page, maths done by deterministic
          code — no LLM near the numbers.
        </p>
      </header>

      <ResultsView report={report} />

      <div className="mt-12 rounded-xl bg-emerald-600 p-6 text-white">
        <h2 className="text-2xl font-bold">What is your stack overpaying?</h2>
        <p className="mt-2 text-emerald-100">
          Describe your workload in plain English or fill the form. Free, no
          login, results before we ever ask for an email.
        </p>
        <Link
          href="/"
          className="mt-4 inline-block rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-emerald-800 hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-white"
        >
          Run my numbers
        </Link>
      </div>

      <footer className="mt-12 border-t border-neutral-200 pt-6 text-sm text-neutral-500 dark:border-neutral-800">
        Report generated {new Date(stored.createdAt).toLocaleDateString("en-GB")}.
        Meterline committed-capacity saving assumes a flat 20% off list price.
      </footer>
    </main>
  );
}
