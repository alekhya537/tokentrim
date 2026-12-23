"use client";

import { useState } from "react";
import type { InferredField } from "@/lib/intake";
import { WorkloadLine } from "@/lib/types";

// Mirrors MAX_INTAKE_CHARS in lib/intake.ts; kept local so the server-side
// prompt and Zod schema never enter the client bundle.
const MAX_INTAKE_CHARS = 2000;

interface IntakeResponse {
  lines?: WorkloadLine[];
  inferred?: Record<string, InferredField[]>;
  fallback?: boolean;
  message?: string;
}

/**
 * Plain-English intake box. On success the extracted lines fill the form for
 * review/editing — no cost is calculated until the user confirms. On any
 * failure the manual form below is the fallback, with a clear message.
 */
export default function IntakeBox({
  onExtracted,
}: {
  onExtracted: (lines: WorkloadLine[], inferred: Record<string, InferredField[]>) => void;
}) {
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [message, setMessage] = useState("");

  async function extract() {
    setStatus("loading");
    setMessage("");
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const data = (await response.json()) as IntakeResponse;
      if (!response.ok || data.fallback || !data.lines) {
        setStatus("error");
        setMessage(
          data.message ??
            "The plain-English helper could not read that. Use the form below instead.",
        );
        return;
      }
      setStatus("idle");
      onExtracted(data.lines, data.inferred ?? {});
    } catch {
      setStatus("error");
      setMessage("The plain-English helper is unreachable. Use the form below instead.");
    }
  }

  return (
    <section
      aria-label="Describe your workload in plain English"
      className="mb-8 rounded-xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900 dark:bg-emerald-950"
    >
      <h2 className="text-lg font-semibold">Describe it in plain English</h2>
      <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
        No token counts handy? Say it how you would to a colleague and we will fill the
        form in for you to check. Guessed values are marked — nothing is calculated
        until you confirm.
      </p>
      <label className="mt-4 block text-xs font-medium text-neutral-600 dark:text-neutral-400" htmlFor="intake-description">
        Your workload
      </label>
      <textarea
        id="intake-description"
        className="mt-1 w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-emerald-600 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-50"
        rows={3}
        maxLength={MAX_INTAKE_CHARS}
        placeholder="We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={status === "loading" || description.trim().length < 10}
          onClick={extract}
          className="rounded-md bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {status === "loading" ? "Reading…" : "Fill the form for me"}
        </button>
        <span className="text-xs text-neutral-500">
          Prefer numbers? The manual form below does the same maths.
        </span>
      </div>
      {status === "error" && (
        <p role="alert" className="mt-3 rounded-md bg-amber-100 px-3 py-2 text-sm text-amber-900 dark:bg-amber-950 dark:text-amber-200">
          {message}
        </p>
      )}
    </section>
  );
}
