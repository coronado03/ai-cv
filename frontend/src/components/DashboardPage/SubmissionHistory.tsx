"use client";

import Link from "next/link";
import { RiArrowRightSLine, RiDeleteBinLine } from "react-icons/ri";
import Spinner from "@/components/shared/Spinner/Spinner";

export type Submission = {
  id: string;
  jobDescription: string;
  aiOutput: string | null;
  pdfData: string | null;
  createdAt: string;
};

type SubmissionHistoryProps = {
  history: Submission[];
  loading: boolean;
  error: string | null;
  deleting: string | null;
  onDelete: (id: string) => void;
  onDeleteAll: () => void;
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function snippet(text: string, max = 120) {
  return text.length > max ? text.slice(0, max) + "…" : text;
}

function viewResult(sub: Submission) {
  sessionStorage.setItem("resumeResult", sub.aiOutput ?? "");
  sessionStorage.setItem("resumePdf", sub.pdfData ?? "");
  sessionStorage.setItem(
    "resumeMeta",
    JSON.stringify({ fileName: "resume.pdf", role: "General", submittedAt: sub.createdAt })
  );
  window.location.href = "/results";
}

function StatusBadge({ ready }: { ready: boolean }) {
  return ready ? (
    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
      Ready
    </span>
  ) : (
    <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-semibold text-accent">
      Pending
    </span>
  );
}

export default function SubmissionHistory({
  history,
  loading,
  error,
  deleting,
  onDelete,
  onDeleteAll,
}: SubmissionHistoryProps) {
  return (
    <div className="mt-10">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-foreground">
          Submission history
        </h2>
        {history.length > 0 && (
          <button
            onClick={onDeleteAll}
            disabled={deleting === "all"}
            className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
          >
            <RiDeleteBinLine className="h-3.5 w-3.5" />
            {deleting === "all" ? "Removing…" : "Remove all"}
          </button>
        )}
      </div>

      {loading && (
        <div className="mt-6 flex items-center justify-center py-12">
          <Spinner className="text-accent" />
        </div>
      )}

      {error && <p className="mt-6 text-sm text-red-400">{error}</p>}

      {!loading && !error && history.length === 0 && (
        <div className="mt-6 rounded-xl border border-dashed border-border bg-surface px-6 py-12 text-center">
          <p className="text-sm text-muted">
            No submissions yet.{" "}
            <Link
              href="/resume"
              className="font-medium text-accent hover:text-accent-hover"
            >
              Submit your first resume →
            </Link>
          </p>
        </div>
      )}

      {/* Card layout on mobile */}
      {!loading && history.length > 0 && (
        <div className="mt-4 grid gap-4 sm:hidden">
          {history.map((sub) => (
            <div
              key={sub.id}
              className="rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-start justify-between">
                <p className="text-xs text-muted">{formatDate(sub.createdAt)}</p>
                <StatusBadge ready={!!sub.aiOutput} />
              </div>
              <p className="mt-3 line-clamp-2 text-xs text-muted">
                {snippet(sub.jobDescription)}
              </p>
              <div className="mt-4 flex items-center justify-between">
                <button
                  onClick={() => viewResult(sub)}
                  className="flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover"
                >
                  View result
                  <RiArrowRightSLine className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => onDelete(sub.id)}
                  disabled={deleting === sub.id}
                  className="flex cursor-pointer items-center gap-1 text-xs font-medium text-red-400 hover:text-red-300 disabled:opacity-50"
                >
                  <RiDeleteBinLine className="h-3.5 w-3.5" />
                  {deleting === sub.id ? "Removing…" : "Remove"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Table on desktop */}
      {!loading && history.length > 0 && (
        <div className="mt-4 hidden overflow-hidden rounded-xl border border-border bg-card sm:block">
          <table className="w-full text-sm">
            <thead className="border-b border-border bg-surface">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                  Job description
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                  Date
                </th>
                <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-muted">
                  Status
                </th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {history.map((sub) => (
                <tr key={sub.id} className="transition-colors hover:bg-surface">
                  <td className="max-w-sm px-5 py-4">
                    <p className="line-clamp-2 text-xs text-muted">
                      {snippet(sub.jobDescription)}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-sm text-muted">
                    {formatDate(sub.createdAt)}
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge ready={!!sub.aiOutput} />
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <button
                        onClick={() => viewResult(sub)}
                        className="flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover"
                      >
                        View result
                        <RiArrowRightSLine className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => onDelete(sub.id)}
                        disabled={deleting === sub.id}
                        className="flex cursor-pointer items-center gap-1 text-xs font-medium text-red-400 hover:text-red-300 disabled:opacity-50"
                        title="Remove submission"
                      >
                        <RiDeleteBinLine className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
