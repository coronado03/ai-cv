"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { RiAddLine, RiFileTextLine, RiTimeLine, RiCheckboxCircleLine } from "react-icons/ri";
import SubmissionHistory, { type Submission } from "./SubmissionHistory";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function DashboardPage() {
  const { token, user } = useRequireAuth();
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

      <SubmissionHistory
        history={history}
        loading={loading}
        error={error}
        deleting={deleting}
        onDelete={handleDelete}
        onDeleteAll={handleDeleteAll}
      />
    </div>
  );
}
