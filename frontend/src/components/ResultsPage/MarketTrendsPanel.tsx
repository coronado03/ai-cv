import { RiLineChartLine } from "react-icons/ri";
import type { MarketTrends } from "./types";

export default function MarketTrendsPanel({ marketTrends }: { marketTrends: MarketTrends }) {
  return (
    <div className="mt-6 rounded-xl border border-border bg-card p-6">
      <div className="mb-4 flex items-center gap-2">
        <RiLineChartLine className="h-4 w-4 text-accent" />
        <h2 className="text-xs font-bold uppercase tracking-widest text-muted">
          Market trends
        </h2>
      </div>

      {marketTrends.searchPerformed ? (
        <>
          {marketTrends.summary && (
            <p className="text-sm text-foreground">{marketTrends.summary}</p>
          )}
          {marketTrends.keywords.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {marketTrends.keywords.map((kw, i) => (
                <span
                  key={i}
                  className="rounded-full bg-accent/10 px-2.5 py-1 text-xs font-medium text-accent"
                >
                  {kw}
                </span>
              ))}
            </div>
          )}
        </>
      ) : (
        <p className="text-sm text-muted">
          Live market-trend search wasn&apos;t available for this resume — tailoring used
          the model&apos;s existing knowledge only.
        </p>
      )}
    </div>
  );
}
