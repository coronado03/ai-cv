"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import FormField from "@/components/shared/FormField/FormField";
import Spinner from "@/components/shared/Spinner/Spinner";
import FileDropzone from "./FileDropzone";
import { RiFilePdf2Line } from "react-icons/ri";

type FormErrors = {
  file?: string;
  jobDescription?: string;
};

type ResumeSource = "default" | "upload";

export default function ResumePage() {
  const router = useRouter();
  const { token } = useRequireAuth();
  const [defaultResumeFileName, setDefaultResumeFileName] = useState<
    string | null
  >(null);
  const [loadingDefault, setLoadingDefault] = useState(true);
  const [resumeSource, setResumeSource] = useState<ResumeSource>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const res = await fetch("/api/settings", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          if (data?.defaultResumeFileName) {
            setDefaultResumeFileName(data.defaultResumeFileName);
            setResumeSource("default");
          }
        }
      } finally {
        setLoadingDefault(false);
      }
    })();
  }, [token]);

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

  function validate(): FormErrors {
    const errs: FormErrors = {};
    if (resumeSource === "upload" && !file)
      errs.file = "Please upload a PDF resume.";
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

    setLoading(true);
    try {
      const formData = new FormData();
      if (resumeSource === "upload") formData.append("resume", file!);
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
          fileName:
            resumeSource === "upload" ? file!.name : defaultResumeFileName,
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
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
              <Spinner size="lg" className="text-accent" />
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Analyzing your resume…
                </p>
                <p className="mt-1 text-xs text-muted">
                  Checking market trends and ATS compatibility. This can take a moment.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {!loadingDefault && defaultResumeFileName && (
                <div>
                  <label className="block text-sm font-medium text-foreground">
                    Resume source
                  </label>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setResumeSource("default")}
                      className={`rounded-lg border px-3 py-2.5 text-left text-sm transition-colors ${
                        resumeSource === "default"
                          ? "border-accent/40 bg-accent-light text-foreground"
                          : "border-border bg-surface text-muted hover:border-accent/30"
                      }`}
                    >
                      <span className="flex items-center gap-1.5 font-medium">
                        <RiFilePdf2Line className="h-4 w-4 text-accent" />
                        Use default
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-muted">
                        {defaultResumeFileName}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setResumeSource("upload")}
                      className={`rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                        resumeSource === "upload"
                          ? "border-accent/40 bg-accent-light text-foreground"
                          : "border-border bg-surface text-muted hover:border-accent/30"
                      }`}
                    >
                      Upload a different one
                    </button>
                  </div>
                </div>
              )}

              {resumeSource === "upload" && (
                <FileDropzone
                  file={file}
                  error={errors.file}
                  onFileChange={handleFileChange}
                />
              )}

              <FormField
                id="targetRole"
                name="targetRole"
                type="text"
                label="Target role"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Senior Product Manager at a fintech startup"
              />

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
                Analyze resume
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
