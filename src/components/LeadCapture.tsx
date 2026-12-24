"use client";

import { useState } from "react";
// Kept local so the client bundle does not pull in Zod via lib/leads;
// values must match SPEND_BANDS there (server re-validates anyway).
const SPEND_BANDS = ["under-100", "100-1000", "1000-10000", "over-10000", "not-sure"] as const;
type SpendBand = (typeof SPEND_BANDS)[number];
const SPEND_BAND_LABELS: Record<SpendBand, string> = {
  "under-100": "Under $100/mo",
  "100-1000": "$100–$1,000/mo",
  "1000-10000": "$1,000–$10,000/mo",
  "over-10000": "Over $10,000/mo",
  "not-sure": "Not sure",
};
import type { WorkloadLine } from "@/lib/types";

/**
 * Email capture, shown only after results (brief: email is asked for after
 * the user has seen the numbers). Saving creates the shareable /r/[id]
 * report; the public version strips email, company and workload labels.
 */

type Status =
  | { kind: "idle" }
  | { kind: "saving" }
  | { kind: "saved"; url: string; emailSent: boolean }
  | { kind: "error"; message: string };

export default function LeadCapture({
  lines,
  monthlySaving,
}: {
  lines: WorkloadLine[];
  monthlySaving: number;
}) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState<SpendBand | "">("");
  const [website, setWebsite] = useState(""); // honeypot, hidden from humans
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [copied, setCopied] = useState(false);

  const intent =
    monthlySaving > 1000
      ? "meterline-call"
      : monthlySaving < 50
        ? "price-drop"
        : "save-report";

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setStatus({ kind: "saving" });
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          company,
          role,
          spendBand: spendBand || undefined,
          intent,
          lines,
          website,
        }),
      });
      const data = (await res.json()) as {
        url?: string;
        emailSent?: boolean;
        error?: string;
      };
      if (!res.ok || !data.url) {
        setStatus({
          kind: "error",
          message: data.error ?? "Saving failed just now. Try again in a minute.",
        });
        return;
      }
      setStatus({ kind: "saved", url: data.url, emailSent: Boolean(data.emailSent) });
    } catch {
      setStatus({
        kind: "error",
        message: "Saving failed just now. Your results are still on screen.",
      });
    }
  }

  const inputCls =
    "w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50";
  const labelCls = "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1";

  if (status.kind === "saved") {
    return (
      <div
        role="status"
        className="mt-8 rounded-xl border border-emerald-300 bg-emerald-50 p-5 dark:border-emerald-800 dark:bg-emerald-950"
      >
        <h3 className="text-lg font-bold text-emerald-900 dark:text-emerald-200">
          Report saved.
        </h3>
        <p className="mt-2 text-sm text-emerald-900 dark:text-emerald-200">
          {status.emailSent
            ? "We emailed you the link. "
            : "Here is your link — keep it safe, email is not switched on yet. "}
          Anyone with the link sees models, volumes and savings only; your email
          and company are not on the public page.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <a
            href={status.url}
            className="break-all rounded-md bg-white px-3 py-2 text-sm font-medium text-emerald-800 underline dark:bg-neutral-900 dark:text-emerald-300"
          >
            {status.url}
          </a>
          <button
            type="button"
            className="rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            onClick={async () => {
              await navigator.clipboard.writeText(status.url);
              setCopied(true);
            }}
          >
            {copied ? "Copied" : "Copy link"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={save}
      className="mt-8 rounded-xl border border-neutral-200 p-5 dark:border-neutral-800"
      aria-label="Save this report"
    >
      <h3 className="text-lg font-bold">
        {intent === "price-drop"
          ? "Tell me when prices drop for my stack"
          : "Save this report and get a shareable link"}
      </h3>
      <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
        No login. The public link shows models, volumes and savings — never your
        email or company.
      </p>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelCls} htmlFor="lead-email">Work email</label>
          <input
            id="lead-email"
            type="email"
            required
            autoComplete="email"
            className={inputCls}
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <label className={labelCls} htmlFor="lead-company">Company (optional)</label>
          <input
            id="lead-company"
            autoComplete="organization"
            className={inputCls}
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>
        <div>
          <label className={labelCls} htmlFor="lead-role">Role (optional)</label>
          <input
            id="lead-role"
            autoComplete="organization-title"
            className={inputCls}
            placeholder="e.g. founding engineer"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
        </div>
        <div>
          <label className={labelCls} htmlFor="lead-spend">Monthly LLM spend (optional)</label>
          <select
            id="lead-spend"
            className={inputCls}
            value={spendBand}
            onChange={(e) => setSpendBand(e.target.value as SpendBand | "")}
          >
            <option value="">Prefer not to say</option>
            {SPEND_BANDS.map((band) => (
              <option key={band} value={band}>
                {SPEND_BAND_LABELS[band]}
              </option>
            ))}
          </select>
        </div>
      </div>
      {/* Honeypot: hidden from people, tempting to bots that fill every field. */}
      <div aria-hidden="true" className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden">
        <label htmlFor="lead-website">Website</label>
        <input
          id="lead-website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>
      {status.kind === "error" && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-600">
          {status.message}
        </p>
      )}
      <button
        type="submit"
        disabled={status.kind === "saving"}
        className="mt-4 rounded-md bg-emerald-600 px-6 py-3 text-base font-semibold text-white hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:opacity-60"
      >
        {status.kind === "saving" ? "Saving…" : "Save report & get my link"}
      </button>
    </form>
  );
}
