"use client";

import { useEffect, useState } from "react";
import { MODELS } from "@/lib/models";
import { analyseReport } from "@/lib/engine";
import { QualityRequirement, TaskType, WorkloadLine } from "@/lib/types";

const STORAGE_KEY = "tokentrim-workload-v1";

const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat / support bot",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A over documents",
  agentic: "Agentic / multi-step",
};

const QUALITY_LABELS: Record<QualityRequirement, string> = {
  frontier: "Must stay frontier",
  "good-enough": "Good enough is fine",
  cheapest: "Cheapest that works",
};

function newLine(id = "line-1"): WorkloadLine {
  return {
    // Deterministic default id keeps server and first client render identical.
    id,
    label: "",
    modelId: MODELS[0].id,
    requestsPerMonth: 50000,
    avgInputTokens: 1200,
    avgOutputTokens: 400,
    taskType: "chat",
    quality: "good-enough",
    repeatedPrefixShare: 0.4,
    batchableShare: 0,
  };
}

const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function WorkloadForm() {
  const [lines, setLines] = useState<WorkloadLine[]>([newLine()]);
  const [hydrated, setHydrated] = useState(false);

  // Form state persists across reloads (brief requirement).
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as WorkloadLine[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          // Restoring persisted form state after mount is the one legitimate
          // setState-in-effect here: localStorage does not exist during SSR.
          // eslint-disable-next-line react-hooks/set-state-in-effect
          setLines(parsed);
        }
      }
    } catch {
      // Corrupt storage should never break the tool; fall back to defaults.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
  }, [lines, hydrated]);

  const update = (id: string, patch: Partial<WorkloadLine>) =>
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  const report = analyseReport(lines, MODELS);

  const inputCls =
    "w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50";
  const labelCls = "block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1";

  return (
    <section aria-label="Your LLM workload" className="w-full">
      <div className="space-y-6">
        {lines.map((line, i) => (
          <fieldset
            key={line.id}
            className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800"
          >
            <legend className="px-1 text-sm font-semibold">
              Workload {i + 1}
              {line.label ? `: ${line.label}` : ""}
            </legend>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className={labelCls} htmlFor={`label-${line.id}`}>Name (optional)</label>
                <input
                  id={`label-${line.id}`}
                  className={inputCls}
                  placeholder="e.g. support bot"
                  value={line.label}
                  onChange={(e) => update(line.id, { label: e.target.value })}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor={`model-${line.id}`}>Current model</label>
                <select
                  id={`model-${line.id}`}
                  className={inputCls}
                  value={line.modelId}
                  onChange={(e) => update(line.id, { modelId: e.target.value })}
                >
                  {MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.provider} — {m.name} (${m.inputPerM}/${m.outputPerM} per 1M)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls} htmlFor={`task-${line.id}`}>Task type</label>
                <select
                  id={`task-${line.id}`}
                  className={inputCls}
                  value={line.taskType}
                  onChange={(e) => update(line.id, { taskType: e.target.value as TaskType })}
                >
                  {Object.entries(TASK_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls} htmlFor={`req-${line.id}`}>Requests / month</label>
                <input
                  id={`req-${line.id}`}
                  type="number"
                  min={0}
                  className={inputCls}
                  value={line.requestsPerMonth}
                  onChange={(e) => update(line.id, { requestsPerMonth: Math.max(0, Number(e.target.value) || 0) })}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor={`in-${line.id}`}>Avg input tokens / request</label>
                <input
                  id={`in-${line.id}`}
                  type="number"
                  min={0}
                  className={inputCls}
                  value={line.avgInputTokens}
                  onChange={(e) => update(line.id, { avgInputTokens: Math.max(0, Number(e.target.value) || 0) })}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor={`out-${line.id}`}>Avg output tokens / request</label>
                <input
                  id={`out-${line.id}`}
                  type="number"
                  min={0}
                  className={inputCls}
                  value={line.avgOutputTokens}
                  onChange={(e) => update(line.id, { avgOutputTokens: Math.max(0, Number(e.target.value) || 0) })}
                />
              </div>
              <div>
                <label className={labelCls} htmlFor={`quality-${line.id}`}>Quality requirement</label>
                <select
                  id={`quality-${line.id}`}
                  className={inputCls}
                  value={line.quality}
                  onChange={(e) => update(line.id, { quality: e.target.value as QualityRequirement })}
                >
                  {Object.entries(QUALITY_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls} htmlFor={`prefix-${line.id}`}>
                  Repeated prefix share: {Math.round(line.repeatedPrefixShare * 100)}%
                </label>
                <input
                  id={`prefix-${line.id}`}
                  type="range"
                  min={0}
                  max={100}
                  className="w-full accent-emerald-600"
                  value={Math.round(line.repeatedPrefixShare * 100)}
                  onChange={(e) => update(line.id, { repeatedPrefixShare: Number(e.target.value) / 100 })}
                />
                <p className="mt-1 text-xs text-neutral-500">System prompt / shared context resent every request.</p>
              </div>
              <div>
                <label className={labelCls} htmlFor={`batch-${line.id}`}>
                  Can wait 24h (batch): {Math.round(line.batchableShare * 100)}%
                </label>
                <input
                  id={`batch-${line.id}`}
                  type="range"
                  min={0}
                  max={100}
                  className="w-full accent-emerald-600"
                  value={Math.round(line.batchableShare * 100)}
                  onChange={(e) => update(line.id, { batchableShare: Number(e.target.value) / 100 })}
                />
                <p className="mt-1 text-xs text-neutral-500">Nightly jobs, tagging, offline summarisation.</p>
              </div>
            </div>
            {lines.length > 1 && (
              <button
                type="button"
                className="mt-3 text-sm text-red-600 underline"
                onClick={() => setLines((prev) => prev.filter((l) => l.id !== line.id))}
              >
                Remove this workload
              </button>
            )}
          </fieldset>
        ))}
      </div>

      <button
        type="button"
        className="mt-4 rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
        onClick={() => setLines((prev) => [...prev, newLine(`line-${Date.now()}`)])}
      >
        + Add another workload
      </button>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3" aria-live="polite">
        <div className="rounded-xl bg-neutral-100 p-4 dark:bg-neutral-900">
          <p className="text-xs uppercase tracking-wide text-neutral-500">You spend today</p>
          <p className="mt-1 text-3xl font-bold">{usd(report.currentMonthlyCost)}<span className="text-base font-normal">/mo</span></p>
        </div>
        <div className="rounded-xl bg-emerald-50 p-4 dark:bg-emerald-950">
          <p className="text-xs uppercase tracking-wide text-emerald-700 dark:text-emerald-400">Optimised</p>
          <p className="mt-1 text-3xl font-bold text-emerald-800 dark:text-emerald-300">{usd(report.optimisedMonthlyCost)}<span className="text-base font-normal">/mo</span></p>
        </div>
        <div className="rounded-xl bg-emerald-600 p-4 text-white">
          <p className="text-xs uppercase tracking-wide text-emerald-100">You could save</p>
          <p className="mt-1 text-3xl font-bold">{usd(report.annualSaving)}<span className="text-base font-normal">/yr</span></p>
        </div>
      </div>

      <ul className="mt-6 space-y-2 text-sm">
        {report.lines.map((r) => (
          <li key={r.line.id} className="rounded-lg border border-neutral-200 p-3 dark:border-neutral-800">
            <strong>{r.line.label || TASK_LABELS[r.line.taskType]}</strong>: {usd(r.currentMonthlyCost)}/mo on{" "}
            {r.currentModel.name} → {usd(r.optimisedMonthlyCost)}/mo. {r.recommendationReason}
          </li>
        ))}
      </ul>
    </section>
  );
}
