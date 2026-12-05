"use client";

import { useEffect, useState } from "react";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import Spinner from "@/components/shared/Spinner/Spinner";
import FileDropzone from "@/components/ResumePage/FileDropzone";
import { RiFilePdf2Line } from "react-icons/ri";

type CurrentSettings = {
  defaultResumeFileName: string | null;
  updatedAt: string | null;
};

export default function SettingsPage() {
  const { token } = useRequireAuth();
  const [current, setCurrent] = useState<CurrentSettings | null>(null);
  const [loadingCurrent, setLoadingCurrent] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string>();
  const [success, setSuccess] = useState<string>();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const res = await fetch("/api/settings", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setCurrent(await res.json());
        }
      } finally {
        setLoadingCurrent(false);
      }
    })();
  }, [token]);

  function handleFileChange(selected: File | null) {
    setError(undefined);
    setSuccess(undefined);
    if (!selected) return;
    if (selected.type !== "application/pdf") {
      setError("Only PDF files are accepted.");
      setFile(null);
      return;
    }
    setFile(selected);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) {
      setError("Please upload a PDF resume.");
      return;
    }

    setSaving(true);
    setError(undefined);
    setSuccess(undefined);
    try {
      const formData = new FormData();
      formData.append("resume", file);

      const res = await fetch("/api/settings/resume", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.message ?? "Failed to save settings. Please try again.");
        return;
      }

      const data = await res.json();
      setCurrent(data);
      setFile(null);
      setSuccess("Default resume saved.");
    } catch {
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-full bg-background py-12 px-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Settings</h1>
          <p className="mt-2 text-sm text-muted">
            Manage your default resume and account preferences.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-8 shadow-2xl shadow-black/40">
          <h2 className="text-base font-semibold text-foreground">
            Default resume
          </h2>
          <p className="mt-1 text-sm text-muted">
            Upload a PDF to keep as your default resume.
          </p>

          {!loadingCurrent && current?.defaultResumeFileName && (
            <div className="mt-4 flex items-center gap-3 rounded-lg border border-border bg-surface px-4 py-3">
              <RiFilePdf2Line className="h-5 w-5 text-accent" />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">
                  {current.defaultResumeFileName}
                </p>
                {current.updatedAt && (
                  <p className="text-xs text-muted">
                    Updated {new Date(current.updatedAt).toLocaleString()}
                  </p>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-6">
            <FileDropzone
              file={file}
              error={error}
              onFileChange={handleFileChange}
            />

            {success && (
              <p className="text-xs font-medium text-accent">{success}</p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm font-semibold text-black transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? <Spinner size="sm" /> : "Save default resume"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
