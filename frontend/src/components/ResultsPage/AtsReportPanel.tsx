import { RiCheckLine, RiCloseLine, RiShieldCheckLine } from "react-icons/ri";
import type { AtsReport } from "./types";

export default function AtsReportPanel({ atsReport }: { atsReport: AtsReport }) {
  const passedCount = atsReport.checks.filter((c) => c.passed).length;

  return (
    <div className="mt-6 rounded-xl border border-border bg-card p-6">
      <div className="mb-4 flex items-center gap-2">
        <RiShieldCheckLine className="h-4 w-4 text-accent" />
        <h2 className="text-xs font-bold uppercase tracking-widest text-muted">
          ATS checklist &middot; {passedCount}/{atsReport.checks.length} passed
        </h2>
      </div>

      <ul className="space-y-2.5">
        {atsReport.checks.map((check, i) => (
          <li key={i} className="flex items-start gap-2.5 text-sm">
            {check.passed ? (
              <RiCheckLine className="mt-0.5 h-4 w-4 flex-shrink-0 text-emerald-400" />
            ) : (
              <RiCloseLine className="mt-0.5 h-4 w-4 flex-shrink-0 text-red-400" />
            )}
            <div>
              <span className="text-foreground">{check.rule}</span>
              {check.detail && (
                <p className="mt-0.5 text-xs text-muted">{check.detail}</p>
              )}
            </div>
          </li>
        ))}
      </ul>

      {atsReport.flaggedIssues.length > 0 && (
        <div className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-400">
          <p className="font-semibold">Flagged issues</p>
          <ul className="mt-1 list-inside list-disc space-y-0.5">
            {atsReport.flaggedIssues.map((issue, i) => (
              <li key={i}>{issue}</li>
            ))}
          </ul>
        </div>
      )}

      {atsReport.matchedKeywords.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-semibold text-muted">Matched keywords</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {atsReport.matchedKeywords.map((kw, i) => (
              <span
                key={i}
                className="rounded-full border border-border bg-surface px-2.5 py-1 text-xs text-foreground"
              >
                {kw}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
