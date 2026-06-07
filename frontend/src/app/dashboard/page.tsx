"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { RiAddLine, RiArrowRightSLine, RiFileTextLine, RiTimeLine, RiCheckboxCircleLine, RiDeleteBinLine } from "react-icons/ri";

interface Submission {
  id: string;
  jobDescription: string;
  aiOutput: string | null;
  pdfData: string | null;
  createdAt: string;
}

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

export default function DashboardPage() {
  const { token, user } = useAuth();
  const [history, setHistory] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    fetch("/api/resume/history", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setHistory(data);
      })
      .catch(() => setError("Failed to load history."))
      .finally(() => setLoading(false));
  }, [token]);

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to remove this submission?")) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/resume/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setHistory((prev) => prev.filter((s) => s.id !== id));
      } else {
        setError("Failed to delete submission.");
      }
    } catch {
      setError("Failed to delete submission.");
    } finally {
      setDeleting(null);
    }
  }

  async function handleDeleteAll() {
    if (!confirm("Are you sure you want to remove all submissions? This cannot be undone.")) return;
    setDeleting("all");
    try {
      const res = await fetch("/api/resume/history", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setHistory([]);
      } else {
        setError("Failed to delete submissions.");
      }
    } catch {
      setError("Failed to delete submissions.");
    } finally {
      setDeleting(null);
    }
  }

  const displayName = user?.firstName ?? user?.email ?? "there";

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      {/* Welcome header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Welcome back,{" "}
            <span className="text-accent">{displayName}</span>
          </h1>
          <p className="mt-1 text-sm text-muted">
            Here&apos;s an overview of your resume analyses.
          </p>
        </div>
        <Link
          href="/resume"
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-accent-hover"
        >
          <RiAddLine className="h-4 w-4" />
          New submission
        </Link>
      </div>

      {/* Stats */}
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2">
            <RiFileTextLine className="h-4 w-4 text-accent" />
            <p className="text-sm text-muted">Total analyses</p>
          </div>
          <p className="mt-2 text-3xl font-bold text-foreground">
            {history.length}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2">
            <RiTimeLine className="h-4 w-4 text-accent" />
            <p className="text-sm text-muted">Last submitted</p>
          </div>
          <p className="mt-2 text-3xl font-bold text-foreground">
            {history[0] ? formatDate(history[0].createdAt) : "—"}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2">
            <RiCheckboxCircleLine className="h-4 w-4 text-accent" />
            <p className="text-sm text-muted">AI outputs ready</p>
          </div>
          <p className="mt-2 text-3xl font-bold text-foreground">
            {history.filter((h) => h.aiOutput).length}
          </p>
        </div>
      </div>

      {/* History */}
      <div className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">
            Submission history
          </h2>
          {history.length > 0 && (
            <button
              onClick={handleDeleteAll}
              disabled={deleting === "all"}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50"
            >
              <RiDeleteBinLine className="h-3.5 w-3.5" />
              {deleting === "all" ? "Removing…" : "Remove all"}
            </button>
          )}
        </div>

        {loading && (
          <p className="mt-6 text-sm text-muted">Loading…</p>
        )}

        {error && (
          <p className="mt-6 text-sm text-red-400">{error}</p>
        )}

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
                  {sub.aiOutput ? (
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                      Ready
                    </span>
                  ) : (
                    <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-semibold text-accent">
                      Pending
                    </span>
                  )}
                </div>
                <p className="mt-3 line-clamp-2 text-xs text-muted">
                  {snippet(sub.jobDescription)}
                </p>
                <div className="mt-4 flex items-center justify-between">
                  <button
                    onClick={() => {
                      sessionStorage.setItem("resumeResult", sub.aiOutput ?? "");
                      sessionStorage.setItem("resumePdf", sub.pdfData ?? "");
                      sessionStorage.setItem(
                        "resumeMeta",
                        JSON.stringify({ fileName: "resume.pdf", role: "General", submittedAt: sub.createdAt })
                      );
                      window.location.href = "/results";
                    }}
                    className="flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover"
                  >
                    View result
                    <RiArrowRightSLine className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(sub.id)}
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
                  <tr
                    key={sub.id}
                    className="transition-colors hover:bg-surface"
                  >
                    <td className="max-w-sm px-5 py-4">
                      <p className="line-clamp-2 text-xs text-muted">
                        {snippet(sub.jobDescription)}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-sm text-muted">
                      {formatDate(sub.createdAt)}
                    </td>
                    <td className="px-5 py-4">
                      {sub.aiOutput ? (
                        <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
                          Ready
                        </span>
                      ) : (
                        <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-semibold text-accent">
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          onClick={() => {
                            sessionStorage.setItem("resumeResult", sub.aiOutput ?? "");
                            sessionStorage.setItem(
                              "resumeMeta",
                              JSON.stringify({ fileName: "resume.pdf", role: "General", submittedAt: sub.createdAt })
                            );
                            window.location.href = "/results";
                          }}
                          className="flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover"
                        >
                          View result
                          <RiArrowRightSLine className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(sub.id)}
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
    </div>
  );
}
