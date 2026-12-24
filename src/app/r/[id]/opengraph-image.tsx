import { ImageResponse } from "next/og";
import { analyseReport } from "@/lib/engine";
import { REPORT_ID_PATTERN } from "@/lib/leads";
import { MODELS } from "@/lib/models";
import { getReport } from "@/lib/store";


/**
 * Dynamically generated OG image per report (the growth loop: the savings
 * figure is the preview). Twitter/X reuses this via twitter-image.tsx.
 */

export const alt = "TokenTrim report: monthly LLM savings found";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const usd = (n: number) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const stored = REPORT_ID_PATTERN.test(id) ? await getReport(id) : null;
  const report = stored ? analyseReport(stored.lines, MODELS) : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 72,
          backgroundColor: "#064e3b",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 32, letterSpacing: 4, color: "#6ee7b7" }}>
          TOKENTRIM BY METERLINE
        </div>
        {report ? (
          <>
            <div style={{ fontSize: 110, fontWeight: 800, marginTop: 24 }}>
              {`${usd(report.monthlySaving)}/mo`}
            </div>
            <div style={{ fontSize: 44, marginTop: 8 }}>
              {`of LLM spend we could cut — ${usd(report.annualSaving)} a year`}
            </div>
            <div style={{ fontSize: 32, marginTop: 32, color: "#a7f3d0" }}>
{`${usd(report.currentMonthlyCost)}/mo today → ${usd(report.optimisedMonthlyCost)}/mo optimised. Prices traced to official provider pages.`}
            </div>
          </>
        ) : (
          <div style={{ fontSize: 72, fontWeight: 800, marginTop: 24 }}>
            Find the LLM spend you can cut.
          </div>
        )}
      </div>
    ),
    size,
  );
}
