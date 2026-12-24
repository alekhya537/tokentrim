"use client";

import { LeverBreakdown, ReportResult, WorkloadLine } from "@/lib/types";
import LeadCapture from "./LeadCapture";

const usd = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: n < 100 ? 2 : 0,
  });

const LEVER_LABELS: { key: keyof LeverBreakdown; label: string; blurb: string }[] = [
  { key: "downgrade", label: "Model downgrade", blurb: "Cheapest model that still meets your quality bar" },
  { key: "caching", label: "Prompt caching", blurb: "Repeated prefix billed at the cache-read price" },
  { key: "batch", label: "Batch pricing", blurb: "Discount on traffic that can wait 24 hours" },
  { key: "routing", label: "Routing", blurb: "Easy requests sent to a small model (frontier-locked lines)" },
  { key: "meterline", label: "Meterline committed capacity", blurb: "Flat 20% off the optimised remainder" },
];

function LeverChart({ levers, monthlySaving }: { levers: LeverBreakdown; monthlySaving: number }) {
  const max = Math.max(...LEVER_LABELS.map(({ key }) => Math.abs(levers[key])), 1);
  return (
    <div>
      <h3 className="text-base font-semibold">Where the saving comes from</h3>
      <p className="mt-1 text-sm text-neutral-500">
        Levers apply in this order, each priced on what the previous one left, so no
        dollar is counted twice.
      </p>
      <ul className="mt-4 space-y-3">
        {LEVER_LABELS.map(({ key, label, blurb }) => {
          const value = levers[key];
          const width = Math.max(0, (value / max) * 100);
          return (
            <li key={key}>
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                <span className="font-medium">{label}</span>
                <span className={value > 0 ? "font-semibold text-emerald-700 dark:text-emerald-400" : "text-neutral-500"}>
                  {value > 0 ? `−${usd(value)}/mo` : value < 0 ? `+${usd(-value)}/mo` : "$0/mo"}
                </span>
              </div>
              <div
                className="mt-1 h-3 w-full overflow-hidden rounded bg-neutral-200 dark:bg-neutral-800"
                role="img"
                aria-label={`${label}: ${usd(value)} per month of the ${usd(monthlySaving)} monthly saving`}
              >
                <div className="h-full rounded bg-emerald-600" style={{ width: `${width}%` }} />
              </div>
              <p className="mt-1 text-xs text-neutral-500">{blurb}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function ResultsView({
  report,
  lines,
}: {
  report: ReportResult;
  /** Present on the home page (enables save/share); absent on public /r/[id]. */
  lines?: WorkloadLine[];
}) {
  const bigSaving = report.monthlySaving > 1000;
  const smallSaving = report.monthlySaving < 50;

  return (
    <section aria-label="Your savings report" className="mt-10">
      <h2 className="text-2xl font-bold">Your report</h2>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3" aria-live="polite">
        <div className="rounded-xl bg-neutral-100 p-5 dark:bg-neutral-900">
          <p className="text-xs uppercase tracking-wide text-neutral-500">You spend today</p>
          <p className="mt-1 text-4xl font-bold">
            {usd(report.currentMonthlyCost)}
            <span className="text-base font-normal">/mo</span>
          </p>
        </div>
        <div className="rounded-xl bg-emerald-50 p-5 dark:bg-emerald-950">
          <p className="text-xs uppercase tracking-wide text-emerald-700 dark:text-emerald-400">Optimised</p>
          <p className="mt-1 text-4xl font-bold text-emerald-800 dark:text-emerald-300">
            {usd(report.optimisedMonthlyCost)}
            <span className="text-base font-normal">/mo</span>
          </p>
        </div>
        <div className="rounded-xl bg-emerald-600 p-5 text-white">
          <p className="text-xs uppercase tracking-wide text-emerald-100">You could save</p>
          <p className="mt-1 text-4xl font-bold">
            {usd(report.annualSaving)}
            <span className="text-base font-normal">/yr</span>
          </p>
          <p className="mt-1 text-sm text-emerald-100">{usd(report.monthlySaving)}/month</p>
        </div>
      </div>

      {bigSaving && (
        <div className="mt-6 rounded-xl border-2 border-emerald-600 bg-emerald-50 p-5 dark:bg-emerald-950">
          <h3 className="text-lg font-bold text-emerald-900 dark:text-emerald-200">
            Saving over $1,000 a month? Meterline can capture more of it.
          </h3>
          <p className="mt-2 text-sm text-emerald-900 dark:text-emerald-200">
            Workloads like yours are exactly who Meterline sells committed-use capacity
            and routing to. The 20% committed-capacity saving above is the flat
            assumption; a call works out your real number against your actual traffic.
          </p>
          <a
            href="mailto:hello@meterline.example?subject=TokenTrim%20report%20%E2%80%94%20Meterline%20call"
            className="mt-4 inline-block rounded-md bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2"
          >
            Book a Meterline call
          </a>
        </div>
      )}

      {smallSaving && (
        <div className="mt-6 rounded-xl border border-neutral-300 bg-neutral-50 p-5 dark:border-neutral-700 dark:bg-neutral-900">
          <h3 className="text-lg font-bold">Honestly? Your setup is already efficient.</h3>
          <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
            We found under $50/month of savings, and we are not going to invent more.
            Prices move fast, though — if a cheaper model lands for your stack, that is
            when this becomes worth re-running.
          </p>
          <a
            href="mailto:hello@meterline.example?subject=Tell%20me%20when%20prices%20drop%20for%20my%20stack"
            className="mt-4 inline-block rounded-md border border-neutral-300 px-5 py-2.5 text-sm font-semibold hover:bg-neutral-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:border-neutral-700 dark:hover:bg-neutral-800"
          >
            Tell me when prices drop for my stack
          </a>
        </div>
      )}

      {lines && <LeadCapture lines={lines} monthlySaving={report.monthlySaving} />}

      <div className="mt-8">
        <LeverChart levers={report.levers} monthlySaving={report.monthlySaving} />
      </div>

      <h3 className="mt-10 text-base font-semibold">Workload by workload</h3>
      <div className="mt-4 space-y-6">
        {report.lines.map((r) => (
          <article
            key={r.line.id}
            className="rounded-xl border border-neutral-200 p-5 dark:border-neutral-800"
          >
            <h4 className="font-semibold">
              {r.line.label || r.line.taskType}: {usd(r.currentMonthlyCost)}/mo on{" "}
              {r.currentModel.name} → {usd(r.optimisedMonthlyCost)}/mo
              <span className="ml-2 text-emerald-700 dark:text-emerald-400">
                save {usd(r.monthlySaving)}/mo
              </span>
            </h4>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
              {r.recommendationReason}
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <caption className="pb-2 text-left text-xs text-neutral-500">
                  Top 3 model options for this workload, priced with caching and batch
                  levers applied (before routing and Meterline capacity).
                </caption>
                <thead>
                  <tr className="border-b border-neutral-200 dark:border-neutral-800">
                    <th scope="col" className="py-2 pr-3 font-medium">Model</th>
                    <th scope="col" className="py-2 pr-3 font-medium">Quality tier</th>
                    <th scope="col" className="py-2 pr-3 font-medium">List price /1M</th>
                    <th scope="col" className="py-2 font-medium">Cost with levers</th>
                  </tr>
                </thead>
                <tbody>
                  {r.topOptions.map((option, i) => (
                    <tr
                      key={option.model.id}
                      className={
                        i === 0
                          ? "border-b border-neutral-100 bg-emerald-50 font-medium dark:border-neutral-900 dark:bg-emerald-950"
                          : "border-b border-neutral-100 dark:border-neutral-900"
                      }
                    >
                      <td className="py-2 pr-3">
                        {option.model.provider} — {option.model.name}
                        {i === 0 && (
                          <span className="ml-2 rounded bg-emerald-600 px-1.5 py-0.5 text-xs font-semibold text-white">
                            Recommended
                          </span>
                        )}
                        {option.model.id === r.currentModel.id && (
                          <span className="ml-2 text-xs text-neutral-500">(current)</span>
                        )}
                      </td>
                      <td className="py-2 pr-3 capitalize">{option.model.tier}</td>
                      <td className="py-2 pr-3">
                        ${option.model.inputPerM} in / ${option.model.outputPerM} out
                      </td>
                      <td className="py-2">{usd(option.monthlyCost)}/mo</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs text-neutral-500">
              Trade-off: cheaper tiers save more but give up headroom on hard requests.
              Tier placements and their benchmark evidence are in MODEL_TIERS.md; every
              price traces to the provider&apos;s official pricing page.
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
