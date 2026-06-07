"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { RiUploadCloud2Line, RiFilePdf2Line, RiLoader4Line } from "react-icons/ri";

interface FormErrors {
  file?: string;
  jobDescription?: string;
}

export default function ResumePage() {
  const router = useRouter();
  const { token } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  function handleFileChange(selected: File | null) {
    setErrors((prev) => ({ ...prev, file: undefined }));
    if (!selected) return;
    if (selected.type !== "application/pdf") {
      setErrors((prev) => ({ ...prev, file: "Only PDF files are accepted." }));
      setFile(null);
      return;
    }
    setFile(selected);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0] ?? null;
    handleFileChange(dropped);
  }

  function validate(): FormErrors {
    const errs: FormErrors = {};
    if (!file) errs.file = "Please upload a PDF resume.";
    if (!jobDescription.trim())
      errs.jobDescription = "Please paste a job description.";
    return errs;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    if (!token) {
      router.push("/login");
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("resume", file!);
      formData.append("jobDescription", jobDescription);
      if (targetRole) formData.append("targetRole", targetRole);

      const headers: Record<string, string> = { Authorization: `Bearer ${token}` };

      const res = await fetch("/api/resume/submit", {
        method: "POST",
        headers,
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setErrors({ file: data?.message ?? "Submission failed. Please try again." });
        return;
      }

      const data = await res.json();
      sessionStorage.setItem("resumeResult", data.aiOutput ?? "");
      sessionStorage.setItem("resumePdf", data.pdfData ?? "");
      sessionStorage.setItem(
        "resumeMeta",
        JSON.stringify({
          fileName: file!.name,
          role: targetRole || "General",
          submittedAt: data.createdAt ?? new Date().toISOString(),
        })
      );
      router.push("/results");
    } catch {
      setErrors({ file: "Unable to connect to the server. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-full bg-background py-12 px-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">
            Submit your resume
          </h1>
          <p className="mt-2 text-sm text-muted">
            Upload your resume and paste a job description for role-specific AI tailoring.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-8 shadow-2xl shadow-black/40">
          <form onSubmit={handleSubmit} noValidate className="space-y-6">
            {/* File upload */}
            <div>
              <label className="block text-sm font-medium text-foreground">
                Resume (PDF)
              </label>
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                className={`mt-1.5 flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                  dragOver
                    ? "border-accent bg-accent-light"
                    : errors.file
                      ? "border-red-500/40 bg-red-500/5"
                      : file
                        ? "border-accent/40 bg-accent-light"
                        : "border-border bg-surface hover:border-accent/30"
                }`}
              >
                {file ? (
                  <RiFilePdf2Line className="h-10 w-10 text-accent" />
                ) : (
                  <RiUploadCloud2Line className="h-10 w-10 text-muted" />
                )}

                {file ? (
                  <p className="mt-3 text-sm font-medium text-foreground">
                    {file.name}
                  </p>
                ) : (
                  <>
                    <p className="mt-3 text-sm font-medium text-foreground">
                      Drag &amp; drop your PDF here
                    </p>
                    <p className="mt-1 text-xs text-muted">PDF only — max 5 MB</p>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-4 rounded-lg border border-border bg-card px-4 py-2 text-xs font-semibold text-foreground transition-colors hover:border-accent/40 hover:bg-surface"
                >
                  {file ? "Change file" : "Choose file"}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/pdf"
                  className="sr-only"
                  onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                />
              </div>
              {errors.file && (
                <p className="mt-1.5 text-xs text-red-400">{errors.file}</p>
              )}
            </div>

            {/* Target role */}
            <div>
              <label
                htmlFor="targetRole"
                className="block text-sm font-medium text-foreground"
              >
                Target role{" "}
                <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                id="targetRole"
                name="targetRole"
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Senior Product Manager at a fintech startup"
                className="mt-1.5 block w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:border-accent/50 focus:outline-none focus:ring-2 focus:ring-accent/20"
              />
            </div>

            {/* Job description */}
            <div>
              <label
                htmlFor="jobDescription"
                className="block text-sm font-medium text-foreground"
              >
                Job description
              </label>
              <p className="mt-0.5 text-xs text-muted">
                Paste the full job posting to get keyword-matched tailoring.
              </p>
              <textarea
                id="jobDescription"
                name="jobDescription"
                rows={7}
                value={jobDescription}
                onChange={(e) => {
                  setJobDescription(e.target.value);
                  if (errors.jobDescription)
                    setErrors((prev) => ({ ...prev, jobDescription: undefined }));
                }}
                placeholder="We are looking for a Senior Software Engineer who can…"
                className={`mt-1.5 block w-full rounded-lg border bg-surface px-3 py-2.5 text-sm text-foreground placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/20 ${
                  errors.jobDescription
                    ? "border-red-500/40 focus:border-red-500/40"
                    : "border-border focus:border-accent/50"
                }`}
              />
              {errors.jobDescription && (
                <p className="mt-1.5 text-xs text-red-400">{errors.jobDescription}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 py-3 text-sm font-semibold text-black transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && <RiLoader4Line className="h-4 w-4 animate-spin" />}
              {loading ? "Analyzing your resume…" : "Analyze resume"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
