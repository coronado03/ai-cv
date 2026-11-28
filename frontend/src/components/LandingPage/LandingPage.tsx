"use client";

import Link from "next/link";
import { RiCrosshairLine, RiShieldCheckLine, RiDownload2Line, RiArrowRightLine, RiDoubleQuotesL } from "react-icons/ri";
import { useAuth } from "@/contexts/AuthContext";

const features = [
  {
    icon: RiCrosshairLine,
    title: "AI tailoring",
    body: "Paste any job description and our AI rewrites your resume to match the role's language, priorities, and expectations — without making things up.",
  },
  {
    icon: RiShieldCheckLine,
    title: "ATS optimization",
    body: "Beat automated screening systems used by 99% of Fortune 500 companies. We surface missing keywords and fix formatting that trips up parsers.",
  },
  {
    icon: RiDownload2Line,
    title: "Downloadable results",
    body: "Get your improved resume as a ready-to-send file. No copy-pasting, no reformatting — just download and apply.",
  },
];

const steps = [
  { n: "1", label: "Upload your resume", detail: "PDF supported" },
  { n: "2", label: "Paste the job description", detail: "Any role, any industry" },
  { n: "3", label: "Download your tailored resume", detail: "Ready in seconds" },
];

const testimonials = [
  {
    quote: "I went from no callbacks to three interviews in a week after using this tool.",
    name: "Sarah K.",
    role: "Marketing Manager",
  },
  {
    quote: "The ATS optimization alone is worth it. My resume was getting filtered before.",
    name: "James T.",
    role: "Software Engineer",
  },
  {
    quote: "Finally a tool that actually rewrites my resume, not just scores it.",
    name: "Priya M.",
    role: "Product Manager",
  },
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
          <h1 className="mx-auto mt-6 max-w-3xl text-5xl font-bold tracking-tight text-foreground sm:text-6xl leading-tight">
            Your resume, tailored to{" "}
            <span className="text-accent">every job</span>
            {" "}— instantly
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-muted leading-relaxed">
            Upload your resume, paste a job description, and get a polished,
            ATS-ready version in seconds. Stand out without spending hours
            rewriting.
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
                Analyze my resume — free
                <RiArrowRightLine className="h-4 w-4" />
              </Link>
            )}
            <Link
              href="/results"
              className="rounded-lg border border-border bg-surface px-8 py-3.5 text-sm font-semibold text-foreground transition-all hover:border-accent/30 hover:bg-card"
            >
              See a sample result
            </Link>
          </div>
          {!loggedIn && (
            <p className="mt-5 text-xs text-muted">
              No credit card required &middot; Results in under 30 seconds
            </p>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-foreground">
            Everything you need to get hired
          </h2>
          <p className="mt-3 text-muted">
            Built for job seekers who want results, not guesswork.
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
            Three steps to a better resume
          </h2>
          <p className="mt-2 text-sm text-muted">Simple, fast, effective.</p>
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

      {/* Testimonials */}
      <section className="mx-auto max-w-6xl px-6 py-24">
        <h2 className="text-center text-2xl font-bold text-foreground">
          What job seekers are saying
        </h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          {testimonials.map(({ quote, name, role }) => (
            <div
              key={name}
              className="rounded-2xl border border-border bg-card p-7"
            >
              <RiDoubleQuotesL className="h-6 w-6 text-accent/60" />
              <p className="mt-3 text-sm text-foreground leading-relaxed">
                {quote}
              </p>
              <div className="mt-5">
                <p className="text-sm font-semibold text-foreground">{name}</p>
                <p className="text-xs text-muted">{role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA banner */}
      <section className="mx-6 mb-16 overflow-hidden rounded-3xl bg-accent">
        <div className="px-8 py-14 text-center sm:py-16">
          <h2 className="text-2xl font-bold text-black sm:text-3xl">
            Ready to land your next role?
          </h2>
          <p className="mt-3 text-black/70">
            {loggedIn
              ? "Head to your dashboard and tailor your resume to your next opportunity."
              : "Join thousands of job seekers who improved their chances with AI feedback."}
          </p>
          <Link
            href={loggedIn ? "/dashboard" : "/register"}
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-black px-8 py-3.5 text-sm font-semibold text-accent transition-colors hover:bg-zinc-900"
          >
            {loggedIn ? "Go to dashboard" : "Get started for free"}
            <RiArrowRightLine className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
