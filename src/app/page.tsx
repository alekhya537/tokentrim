import WorkloadForm from "@/components/WorkloadForm";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <header className="mb-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
          TokenTrim by Meterline
        </p>
        <h1 className="mt-2 text-4xl font-bold leading-tight sm:text-5xl">
          Your LLM bill is bigger than it needs to be.
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-neutral-600 dark:text-neutral-400">
          Most teams pick one model at launch and never revisit it. Describe your
          workload and see, in seconds, which cheaper model, cache, or batch
          discount you are missing — with every price traced to the
          provider&apos;s own pricing page.
        </p>
      </header>
      <WorkloadForm />
      <footer className="mt-12 border-t border-neutral-200 pt-6 text-sm text-neutral-500 dark:border-neutral-800">
        Prices checked against official provider pages (22 Dec 2026, re-checked
        26 Dec 2026). Meterline
        committed-capacity saving assumes a flat 20% off list price. No login
        needed; your inputs stay in your browser until you choose to save a
        report.
      </footer>
    </main>
  );
}
