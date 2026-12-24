import type { StoredLead, StoredReport } from "./leads";

/**
 * Report + lead storage. Server-side only — the Supabase service-role key
 * must never reach the client bundle, so only route handlers and server
 * components import this module.
 *
 * Production path: Supabase (free tier) over its PostgREST API, using plain
 * fetch instead of the SDK — two tables do not justify a dependency, and the
 * service-role key bypasses RLS while the tables themselves have RLS enabled
 * with no public policies (see supabase/schema.sql), so the anon key can
 * read nothing.
 *
 * Fallback path: when SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are unset
 * (local dev, CI, or before the account exists), records live in an in-memory
 * map so the full flow — lead form, shareable URL, OG image — still works
 * and can be tested end to end. It is NOT durable: a restart loses reports.
 * The API response says which backend stored the record (`storage` field),
 * and the UI only promises an emailed link when email actually sent.
 */

export type StorageBackend = "supabase" | "memory";

interface MemoryStore {
  reports: Map<string, StoredReport>;
  leads: StoredLead[];
}

// Survive Next.js dev hot-reloads without losing the map.
const globalStore = globalThis as typeof globalThis & {
  __tokentrimStore?: MemoryStore;
};
const memory: MemoryStore =
  globalStore.__tokentrimStore ??
  (globalStore.__tokentrimStore = { reports: new Map(), leads: [] });

function supabaseConfig(): { url: string; key: string } | null {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return { url: url.replace(/\/$/, ""), key };
}

export function storageBackend(): StorageBackend {
  return supabaseConfig() ? "supabase" : "memory";
}

async function supabaseRequest(
  path: string,
  init: RequestInit,
): Promise<Response> {
  const config = supabaseConfig();
  if (!config) throw new Error("Supabase is not configured");
  return fetch(`${config.url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${config.key}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
    signal: AbortSignal.timeout(10_000),
  });
}

export async function saveReportAndLead(
  report: StoredReport,
  lead: StoredLead,
): Promise<StorageBackend> {
  if (!supabaseConfig()) {
    memory.reports.set(report.id, report);
    memory.leads.push(lead);
    return "memory";
  }
  const reportRes = await supabaseRequest("reports", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({
      id: report.id,
      created_at: report.createdAt,
      lines: report.lines,
    }),
  });
  if (!reportRes.ok) {
    throw new Error(`Supabase reports insert failed: ${reportRes.status}`);
  }
  const leadRes = await supabaseRequest("leads", {
    method: "POST",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify({
      report_id: lead.reportId,
      email: lead.email,
      company: lead.company,
      role: lead.role,
      spend_band: lead.spendBand,
      intent: lead.intent,
      monthly_saving: lead.monthlySaving,
      current_monthly_cost: lead.currentMonthlyCost,
    }),
  });
  if (!leadRes.ok) {
    throw new Error(`Supabase leads insert failed: ${leadRes.status}`);
  }
  return "supabase";
}

export async function getReport(id: string): Promise<StoredReport | null> {
  if (!supabaseConfig()) {
    return memory.reports.get(id) ?? null;
  }
  const res = await supabaseRequest(
    `reports?id=eq.${encodeURIComponent(id)}&select=id,created_at,lines`,
    { method: "GET" },
  );
  if (!res.ok) return null;
  const rows = (await res.json()) as {
    id: string;
    created_at: string;
    lines: StoredReport["lines"];
  }[];
  if (!rows[0]) return null;
  return { id: rows[0].id, createdAt: rows[0].created_at, lines: rows[0].lines };
}
