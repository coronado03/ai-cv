"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import * as Toast from "@radix-ui/react-toast";
import {
  RiDownload2Line,
  RiCheckLine,
  RiFileAddLine,
  RiCloseLine,
  RiBriefcaseLine,
  RiGraduationCapLine,
  RiToolsLine,
  RiUserLine,
} from "react-icons/ri";

/* ── Types ── */
interface ContactInfo {
  email?: string;
  phone?: string;
  linkedin?: string;
  github?: string;
  location?: string;
}
interface ExperienceEntry {
  title: string;
  company: string;
  period: string;
  bullets: string[];
}
interface EducationEntry {
  degree: string;
  institution: string;
  year: string;
}
interface ResumeData {
  name: string;
  contact: ContactInfo;
  summary?: string;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  skills: string[];
}

interface Meta {
  fileName: string;
  role: string;
  submittedAt: string;
}

/* ── Helpers ── */
function parseResume(raw: string): ResumeData | null {
  try {
    return JSON.parse(raw) as ResumeData;
  } catch {
    return null;
  }
}

function Section({
  icon: Icon,
  title,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2 border-b border-border pb-2">
        <Icon className="h-4 w-4 text-accent" />
        <h2 className="text-xs font-bold uppercase tracking-widest text-muted">
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
}

export default function ResultsPage() {
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [rawText, setRawText] = useState<string>("");
  const [pdfBase64, setPdfBase64] = useState<string>("");
  const [meta, setMeta] = useState<Meta | null>(null);
  const [toastOpen, setToastOpen] = useState(false);

  useEffect(() => {
    const storedResult = sessionStorage.getItem("resumeResult") ?? "";
    const storedPdf = sessionStorage.getItem("resumePdf") ?? "";
    const storedMeta = sessionStorage.getItem("resumeMeta");

    setRawText(storedResult);
    setPdfBase64(storedPdf);
    setResumeData(parseResume(storedResult));

    if (storedMeta) {
      try {
        setMeta(JSON.parse(storedMeta));
      } catch {
        // ignore
      }
    }
  }, []);

  function handleDownload() {
    if (pdfBase64) {
      const bytes = Uint8Array.from(atob(pdfBase64), (c) => c.charCodeAt(0));
      const blob = new Blob([bytes], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "tailored_resume.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } else {
      // fallback: download raw text
      const blob = new Blob([rawText], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "tailored_resume.txt";
      a.click();
      URL.revokeObjectURL(url);
    }
    setToastOpen(true);
  }

  const submittedDate = meta?.submittedAt
    ? new Date(meta.submittedAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Your tailored resume
          </h1>
          {meta && (
            <p className="mt-1 text-sm text-muted">
              {meta.fileName} &middot; {meta.role}
              {submittedDate && <> &middot; {submittedDate}</>}
            </p>
          )}
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-black transition-colors hover:bg-accent-hover"
          >
            <RiDownload2Line className="h-4 w-4" />
            {pdfBase64 ? "Download PDF" : "Download .txt"}
          </button>
          <Link
            href="/resume"
            className="flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-accent/30 hover:bg-surface"
          >
            <RiFileAddLine className="h-4 w-4 text-muted" />
            Submit another
          </Link>
        </div>
      </div>

      {/* Resume preview */}
      <div className="mt-8 overflow-hidden rounded-xl border border-border bg-card">
        {/* Toolbar */}
        <div className="flex items-center justify-between border-b border-border bg-surface px-5 py-3">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">
            AI-tailored resume
          </span>
          <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-400">
            ATS-ready
          </span>
        </div>

        {resumeData ? (
          /* ── Structured view ── */
          <div className="space-y-6 p-8">
            {/* Name + contact */}
            <div className="text-center">
              <h1 className="text-2xl font-bold text-foreground">
                {resumeData.name}
              </h1>
              {resumeData.contact && (
                <p className="mt-2 text-xs text-muted">
                  {[
                    resumeData.contact.email,
                    resumeData.contact.phone,
                    resumeData.contact.linkedin,
                    resumeData.contact.github,
                    resumeData.contact.location,
                  ]
                    .filter(Boolean)
                    .join("  ·  ")}
                </p>
              )}
            </div>

            {/* Summary */}
            {resumeData.summary && (
              <Section icon={RiUserLine} title="Summary">
                <p className="text-sm text-foreground leading-relaxed">
                  {resumeData.summary}
                </p>
              </Section>
            )}

            {/* Experience */}
            {resumeData.experience?.length > 0 && (
              <Section icon={RiBriefcaseLine} title="Experience">
                <div className="space-y-5">
                  {resumeData.experience.map((exp, i) => (
                    <div key={i}>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-semibold text-foreground">
                          {exp.company}
                        </span>
                        <span className="shrink-0 text-xs text-muted">
                          {exp.period}
                        </span>
                      </div>
                      <p className="text-sm italic text-muted">{exp.title}</p>
                      <ul className="mt-2 space-y-1">
                        {exp.bullets.map((b, j) => (
                          <li
                            key={j}
                            className="flex gap-2 text-sm text-foreground leading-relaxed"
                          >
                            <span className="mt-0.5 shrink-0 text-accent">•</span>
                            {b}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Education */}
            {resumeData.education?.length > 0 && (
              <Section icon={RiGraduationCapLine} title="Education">
                <div className="space-y-3">
                  {resumeData.education.map((edu, i) => (
                    <div key={i}>
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-semibold text-foreground">
                          {edu.institution}
                        </span>
                        <span className="shrink-0 text-xs text-muted">
                          {edu.year}
                        </span>
                      </div>
                      <p className="text-sm text-muted">{edu.degree}</p>
                    </div>
                  ))}
                </div>
              </Section>
            )}

            {/* Skills */}
            {resumeData.skills?.length > 0 && (
              <Section icon={RiToolsLine} title="Skills">
                <div className="flex flex-wrap gap-2">
                  {resumeData.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </Section>
            )}
          </div>
        ) : (
          /* ── Fallback plain text ── */
          <pre className="whitespace-pre-wrap break-words p-6 font-mono text-sm leading-relaxed text-foreground">
            {rawText}
          </pre>
        )}
      </div>

      {/* Bottom actions */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          onClick={handleDownload}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-accent-hover"
        >
          <RiDownload2Line className="h-4 w-4" />
          {pdfBase64 ? "Download PDF" : "Download .txt"}
        </button>
        <Link
          href="/resume"
          className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition-colors hover:border-accent/30 hover:bg-surface"
        >
          <RiFileAddLine className="h-4 w-4 text-muted" />
          Submit another resume
        </Link>
      </div>

      {/* Download toast */}
      <Toast.Root
        open={toastOpen}
        onOpenChange={setToastOpen}
        className="flex items-start justify-between gap-4 rounded-xl border border-border bg-card px-4 py-3.5 shadow-2xl shadow-black/60"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-emerald-500/15">
            <RiCheckLine className="h-4 w-4 text-emerald-400" />
          </div>
          <div>
            <Toast.Title className="text-sm font-semibold text-foreground">
              Download complete
            </Toast.Title>
            <Toast.Description className="mt-0.5 text-xs text-muted">
              Your tailored resume has been saved.
            </Toast.Description>
          </div>
        </div>
        <Toast.Close className="mt-0.5 text-muted transition-colors hover:text-foreground">
          <RiCloseLine className="h-4 w-4" />
        </Toast.Close>
      </Toast.Root>
    </div>
  );
}
