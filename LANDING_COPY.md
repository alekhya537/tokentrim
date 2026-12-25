# Landing copy — TokenTrim by Meterline

## Hero

**Headline (8 words):** Your LLM bill is bigger than it needs to be.

**Subheadline (24 words):** Describe your workload and see which cheaper
model, prompt cache, or batch discount you are missing — every price traced
to the provider's own page.

**Primary CTA:** Show me my savings

**Secondary CTA:** Describe it in plain English instead

Under the CTA, one trust line: "No login. No card. Your inputs stay in your
browser until you choose to save a report."

## How it works (three steps)

1. **Describe your workload** — in plain English, or line by line: model,
   volume, token sizes, task type.
2. **See the arithmetic** — what you spend today, the cheapest model that
   meets your quality bar, and exactly how much caching, batch pricing and
   routing each contribute. Levers never double-count.
3. **Save and share the report** — email yourself the link, or paste the
   public version into Slack. Your email and company never appear on it.

## Social proof block (mocked — labelled as mocked)

> "We were running ticket tagging on a frontier model. TokenTrim showed the
> same job on a small model with batch pricing, and the maths checked out
> against our invoice." — *Mocked quote, placeholder for a real customer.*

> "The first cost tool that told us we were already efficient on one workload
> instead of inventing savings. That is why we trusted it on the other one."
> — *Mocked quote, placeholder for a real customer.*

## FAQ

**Is my data stored?**
Your workload inputs stay in your browser (localStorage) while you use the
tool. Nothing is sent to a server except the plain-English description if you
use that helper, and your report only if you choose to save it by email. The
public shareable version strips your email, company name and workload labels.

**How accurate is this?**
Every price is copied from the provider's official pricing page, with the
source and check date in PRICING_SOURCES.md, and the maths is deterministic
code — no LLM estimates your bill. It is still an estimate: your real token
counts, cache hit rate and negotiated discounts will move the final number,
so treat the report as a shortlist to verify, not an invoice.

**Do I have to use the plain-English box?**
No. It is a shortcut that fills the form for you, marking every guessed field
for you to check. The manual form does the same maths, and the tool works
fully with the AI helper switched off.

**Why is Meterline's saving exactly 20%?**
Meterline sells committed-use capacity at a flat 20% off list price, so the
report applies that discount last, to whatever spend remains after the other
levers. If your saving from that lever alone is large, that is the case for a
call; if it is small, we say so.

**What if I am already efficient?**
Then the report says so. Under $50/month of potential savings we will not
invent a number to sell you something — instead you can sign up to be told
when prices drop for your stack.
