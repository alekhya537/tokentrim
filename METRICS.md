# Metrics — TokenTrim by Meterline

## North Star

**Qualified reports per week**: completed reports showing over $1,000/month
of potential savings, saved with an email address. TokenTrim is a
lead-generation tool people use a few times a year, so daily active users is
the wrong answer — nobody should open a cost optimizer daily. What Meterline
actually wants is a weekly trickle of teams whose own numbers say "talk to
us", and that is exactly what this counts. It also cannot be gamed by
inflating savings: totals are recomputed server-side from source-traced
prices, and an honest "already efficient" result simply does not count.

## Three input metrics that drive it

1. **Report completion rate** (started a workload → saw results). Drives
   everything downstream; if this is low, the intake/form is too much work.
   Target ≥60% of starts.
2. **Email capture rate** (saw results → saved report). Measures whether the
   results page delivered enough value to trade an email for. Target ≥30%.
3. **Share rate** (saved reports → public report viewed by someone else).
   The growth loop: each shared `/r/[id]` page should bring new visitors at
   zero marginal cost. Target ≥0.3 new visitors per saved report.

## What to instrument first

Funnel events only, no vanity dashboard: `intake_started`,
`intake_fallback` (with reason — this is also the AI-quality metric),
`report_completed` (with savings band, never raw workload), `email_saved`
(with intent tag), `report_shared`, `public_report_viewed`, and
`call_clicked`. Savings are stored as bands (<$50, $50–$1,000, >$1,000) so
analytics never holds a customer's real spend. Two operational counters sit
beside the funnel: intake extractions/day against the cap, and the share of
extractions users edit before confirming — if users correct most inferred
fields, the prompt, not the marketing, needs work.

## What number would change direction

If, after 500 completed reports, fewer than 2% show over $1,000/month of
savings, the audience is wrong — the tool is attracting hobbyists, not teams
with bills — and distribution should shift from general launch channels to
where platform leads with real spend actually are, or the positioning should
move upmarket (usage-CSV import, team reports). Conversely, if email capture
is strong but call clicks are near zero, the savings are real but the
Meterline offer is not credible yet, and the fix is proof (benchmarks, named
customers), not more traffic.
