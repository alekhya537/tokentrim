# Unit economics — TokenTrim by Meterline

All figures are stated assumptions, not measurements; the tool has no users
yet. The point is showing which numbers have to be true.

## What a converted customer is worth

Assume Meterline sells committed-use LLM capacity at a 20% discount to list
(the brief's figure) and keeps a 10% gross margin on the spend routed through
it. A target customer spending $5,000/month on LLM APIs (the middle of the
"worth a call" band — savings over $1,000/month implies spend well above
that) routes $60,000/year through Meterline, worth $6,000/year in gross
margin. With 18-month average retention, lifetime value (LTV) ≈ $9,000. A
larger customer at $20,000/month is worth ~$36,000 LTV, which is why the
report page surfaces the Meterline call only above $1,000/month of savings:
below that, sales time costs more than the account returns.

## Customer acquisition cost by channel

TokenTrim itself is nearly free to run: hosting and database on free tiers,
and the LLM intake is capped at ~$0.30/day worst case (500 extractions/day
maximum, ~$0.0006 each). So CAC is mostly people's time, valued honestly:

| Channel (from GTM.md) | Cost assumption | Reports | CAC per report | CAC per call* |
|---|---|---|---|---|
| Show HN + Reddit launch | 8 hrs writing/replying ≈ $400 | 60 | ~$7 | ~$130 |
| Discord/subreddit answers | 10 hrs over a month ≈ $500 | 40 | ~$13 | ~$250 |
| Price-drop posts + email list | 4 hrs/post ≈ $200 | 30 | ~$7 | ~$130 |
| Product Hunt | 12 hrs prep ≈ $600 | 80 | ~$8 | ~$150 |

* Assumes 35% of reports save an email, 10% of reports show >$1,000/month
savings, and 30% of those book a call — roughly 1 call per 95 reports, or
~1% of reports. At ~$150 CAC per call and even a 10% call→customer rate,
CAC per customer ≈ $1,500 against $9,000 LTV. That ratio is why a free tool
works here: the product being sold is expensive enough to subsidise a lot of
free arithmetic.

## Conversion rates needed to be profitable

The funnel that must hold: visitor → report ≥20%, report → email ≥30%,
report → call ≥1%, call → paying customer ≥10%. Break-even check at modest
scale: 2,000 reports/month → 20 calls → 2 customers/month at $9,000 LTV =
$18,000/month of lifetime margin created, against ~$10/month of tooling and
perhaps $2,000/month of content/community time. The tool does not need to be
a media property; it needs a trickle of the right reports.

## What would have to be true for $1M ARR in 18 months

$1M ARR at $6,000/year margin per customer needs ~167 active customers
(counting margin as revenue; if Meterline books the full routed spend as
revenue, ~17 customers at $60k/year — the margin view is the honest one).
At 2 customers/month from the funnel above, that is 7 years, not 18 months.
To do it in 18 months, one of these must change: average customer spend is
$20k+/month (42 customers needed, ~2.3/month — plausible if the tool targets
bigger workloads deliberately), the call→customer rate is 25%+ because
reports arrive pre-qualified with real numbers, or traffic grows 4× via the
shareable-report loop and Meterline's benchmark content. Most likely all
three partially. The tool's job is not $1M ARR alone; it is making every
Meterline sales conversation start with the customer's own numbers.
