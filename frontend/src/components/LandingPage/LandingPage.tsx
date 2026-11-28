"use client";

import Link from "next/link";
import { RiCrosshairLine, RiShieldCheckLine, RiDownload2Line, RiArrowRightLine, RiFlaskLine } from "react-icons/ri";
import { useAuth } from "@/contexts/AuthContext";

const features = [
  {
    icon: RiCrosshairLine,
    title: "AI tailoring",
    body: "Paste a job description and the system rewrites a resume to match its language and priorities, grounded in the content you provided.",
  },
  {
    icon: RiShieldCheckLine,
    title: "ATS-aware formatting",
    body: "Checks for the keywords and structure that automated screening tools look for, and flags formatting that tends to trip them up.",
  },
  {
    icon: RiDownload2Line,
    title: "Exportable output",
    body: "The tailored result comes back as a downloadable file, so it's easy to inspect and compare against the original.",
  },
];

const steps = [
  { n: "1", label: "Upload a resume", detail: "PDF supported" },
  { n: "2", label: "Paste a job description", detail: "Any role, any industry" },
  { n: "3", label: "Review the tailored output", detail: "Download or compare" },
];

export default function LandingPage() {
  const { user } = useAuth();
  const loggedIn = !!user;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-background">
        {/* Yellow radial glow */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div className="h-[700px] w-[700px] rounded-full bg-accent/10 blur-[120px]" />
        </div>
        {/* Subtle grid overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(#fafafa 1px, transparent 1px), linear-gradient(90deg, #fafafa 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />

        <div className="relative mx-auto max-w-6xl px-6 py-36 text-center">
          <span className="mx-auto inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-medium text-muted">
            <RiFlaskLine className="h-3.5 w-3.5 text-accent" />
            Research prototype &middot; bachelor&apos;s thesis project
          </span>
          <h1 className="mx-auto mt-6 max-w-3xl text-5xl font-bold tracking-tight text-foreground sm:text-6xl leading-tight">
            Exploring AI-assisted{" "}
            <span className="text-accent">resume tailoring</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-muted leading-relaxed">
            A working prototype built to study how large language models can
            analyze a resume against a job description and produce a
            tailored, ATS-aware rewrite.
          </p>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            {loggedIn ? (
              <Link
                href="/dashboard"
                className="flex items-center gap-2 rounded-lg bg-accent px-8 py-3.5 text-sm font-semibold text-black shadow-lg shadow-yellow-500/20 transition-all hover:bg-accent-hover hover:shadow-yellow-500/30"
              >
                Go to dashboard
                <RiArrowRightLine className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                href="/register"
                className="flex items-center gap-2 rounded-lg bg-accent px-8 py-3.5 text-sm font-semibold text-black shadow-lg shadow-yellow-500/20 transition-all hover:bg-accent-hover hover:shadow-yellow-500/30"
              >
                Try the prototype
                <RiArrowRightLine className="h-4 w-4" />
              </Link>
            )}
            <Link
              href="/results"
              className="rounded-lg border border-border bg-surface px-8 py-3.5 text-sm font-semibold text-foreground transition-all hover:border-accent/30 hover:bg-card"
            >
              See a sample output
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-foreground">
            What the prototype does
          </h2>
          <p className="mt-3 text-muted">
            Three capabilities this project builds and evaluates.
          </p>
        </div>
        <div className="mt-14 grid gap-5 sm:grid-cols-3">
          {features.map(({ icon: Icon, title, body }) => (
            <div
              key={title}
              className="group rounded-2xl border border-border bg-card p-8 transition-all hover:border-accent/30 hover:bg-surface"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent transition-colors group-hover:bg-accent/20">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-base font-semibold text-foreground">
                {title}
              </h3>
              <p className="mt-2 text-sm text-muted leading-relaxed">
                {body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-6xl px-6 py-20 text-center">
          <h2 className="text-2xl font-bold text-foreground">
            Try it in three steps
          </h2>
          <p className="mt-2 text-sm text-muted">
            Same flow used to gather results for this project.
          </p>
          <div className="relative mt-14 grid gap-8 sm:grid-cols-3">
            <div className="absolute left-1/6 right-1/6 top-5 hidden border-t-2 border-dashed border-border sm:block" />
            {steps.map(({ n, label, detail }) => (
              <div key={n} className="relative flex flex-col items-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-sm font-bold text-black shadow-lg shadow-yellow-500/20">
                  {n}
                </div>
                <p className="mt-5 font-semibold text-foreground">{label}</p>
                <p className="mt-1 text-sm text-muted">{detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About this project */}
      <section className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h2 className="text-2xl font-bold text-foreground">
          About this project
        </h2>
        <p className="mt-4 text-sm text-muted leading-relaxed">
          This site is the working demo for a bachelor&apos;s thesis
          investigating how AI can assist with resume analysis and tailoring.
          It&apos;s a prototype under active development, not a finished
          product — results are part of ongoing evaluation, and the
          interface is here mainly so the underlying approach can be tried
          hands-on.
        </p>
      </section>

      {/* CTA banner */}
      <section className="mx-6 mb-16 overflow-hidden rounded-3xl bg-accent">
        <div className="px-8 py-14 text-center sm:py-16">
          <h2 className="text-2xl font-bold text-black sm:text-3xl">
            Want to try it yourself?
          </h2>
          <p className="mt-3 text-black/70">
            {loggedIn
              ? "Head to your dashboard to run another resume through the prototype."
              : "Create an account to upload a resume and see the tailored output."}
          </p>
          <Link
            href={loggedIn ? "/dashboard" : "/register"}
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-black px-8 py-3.5 text-sm font-semibold text-accent transition-colors hover:bg-zinc-900"
          >
            {loggedIn ? "Go to dashboard" : "Try the prototype"}
            <RiArrowRightLine className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
