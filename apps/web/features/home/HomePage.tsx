import Link from "next/link";
import { Card } from "@/components/Card";
import { buttonClasses } from "@/components/button-styles";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PlacivoLogo } from "@/components/PlacivoLogo";
import {
  CAPABILITIES,
  JOURNEY_STEPS,
  PRIMARY_CTA,
  SECONDARY_CTA,
  STUDENT_POINTS,
  TP_POINTS,
} from "./content";
import { HomeIconGlyph, TONE_STYLE } from "./home-icons";

// Public landing page for PLACIVO. Standalone (root layout only — no student
// sidebar). The splash animation is mounted around this page by app/page.tsx.
export function HomePage() {
  return (
    <div className="min-h-screen bg-bg text-foreground">
      <HomeNav />
      <main>
        <Hero />
        <JourneySection />
        <CapabilitySection />
        <AudienceSection />
        <ClosingCta />
      </main>
      <HomeFooter />
    </div>
  );
}

/* ---------------------------------------------------------------- nav ---- */

function HomeNav() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/85 shadow-card backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-8">
        <span className="flex items-center gap-2 font-bold tracking-tight">
          <PlacivoLogo size={26} />
          <span>PLACIVO</span>
        </span>
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <Link href={PRIMARY_CTA.href} className={buttonClasses("primary", "sm")}>
            <span className="sm:hidden">Dashboard</span>
            <span className="hidden sm:inline">{PRIMARY_CTA.label}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

/* --------------------------------------------------------------- hero ---- */

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-border">
      {/* subtle lavender / teal ambient glow — same palette as the splash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(40rem 28rem at 18% -20%, hsla(243,75%,62%,0.16), transparent 68%), radial-gradient(34rem 24rem at 88% 0%, hsla(168,76%,44%,0.13), transparent 70%)",
        }}
      />
      <div className="relative mx-auto max-w-3xl px-4 pb-14 pt-14 text-center sm:pb-20 sm:pt-20">
        <PlacivoLogo size={96} className="mx-auto" />
        <h1 className="mt-6 text-[1.9rem] font-bold leading-[1.15] tracking-tight sm:text-[2.75rem] sm:leading-[1.1]">
          From company opportunity to placement offer&nbsp;— in one place.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-muted sm:text-lg">
          PLACIVO is an AI-powered campus placement &amp; career preparation platform. Your T&amp;P
          cell publishes verified opportunities; PLACIVO connects each one to eligibility, a
          job-specific resume, and personalized preparation.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href={PRIMARY_CTA.href} className={buttonClasses("primary", "md")}>
            {PRIMARY_CTA.label}
          </Link>
          <Link href={SECONDARY_CTA.href} className={buttonClasses("secondary", "md")}>
            {SECONDARY_CTA.label}
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------ journey ---- */

function JourneySection() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 md:px-8">
      <SectionHeading
        eyebrow="The PLACIVO journey"
        title="Every step, connected"
        description="Each job flows through the same pipeline — nothing is a separate tool you have to go and find."
      />
      <ol className="mt-7 flex flex-wrap items-center gap-x-1.5 gap-y-3">
        {JOURNEY_STEPS.map((step, i) => (
          <li key={step} className="flex items-center gap-1.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface py-1.5 pl-1.5 pr-3 text-sm font-medium shadow-sm">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand/10 text-[11px] font-semibold text-brand">
                {i + 1}
              </span>
              {step}
            </span>
            {i < JOURNEY_STEPS.length - 1 && (
              <span aria-hidden="true" className="text-muted/70">
                →
              </span>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

/* -------------------------------------------------------- capabilities --- */

function CapabilitySection() {
  return (
    <section className="border-y border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-14 md:px-8">
        <SectionHeading
          eyebrow="What you get"
          title="Placement intelligence and preparation, together"
          description="AI assists with extraction, matching and phrasing. People — the T&P cell — keep authority over every official decision."
        />
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {CAPABILITIES.map((cap) => {
            const tone = TONE_STYLE[cap.tone];
            return (
              <div
                key={cap.title}
                className="flex gap-4 rounded-card border border-border bg-bg p-5"
              >
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
                  style={{ color: tone.color, background: tone.bg }}
                >
                  <HomeIconGlyph name={cap.icon} />
                </span>
                <div>
                  <h3 className="text-[0.95rem] font-semibold text-foreground">{cap.title}</h3>
                  <p className="mt-1 text-sm text-muted">{cap.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------- audiences ---- */

function AudienceSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-14 md:px-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <AudienceCard title="For students" points={STUDENT_POINTS} />
        <AudienceCard title="For your T&P cell" points={TP_POINTS} />
      </div>
      <Card className="mt-6 bg-brand/5">
        <h3 className="text-sm font-semibold text-foreground">AI assists — people decide</h3>
        <p className="mt-1.5 text-sm text-muted">
          Hard eligibility rules (CGPA, branch, backlogs, graduation year) are evaluated by
          deterministic logic, not a language model. AI-generated text is always labelled and never
          invents facts about you — and the T&amp;P cell can review or override AI-assisted
          eligibility at any time.
        </p>
      </Card>
    </section>
  );
}

function AudienceCard({ title, points }: { title: string; points: string[] }) {
  return (
    <Card>
      <h3 className="text-lg font-semibold text-foreground">{title}</h3>
      <ul className="mt-4 space-y-2.5">
        {points.map((point) => (
          <li key={point} className="flex items-start gap-2.5 text-sm text-foreground">
            <CheckIcon />
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/* ------------------------------------------------------- closing CTA ----- */

function ClosingCta() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 md:px-8">
      <div className="relative overflow-hidden rounded-card bg-gradient-to-br from-brand to-accent px-6 py-12 text-center text-brand-foreground sm:px-10">
        <h2 className="text-2xl font-bold sm:text-3xl">Ready to start?</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-brand-foreground/90">
          Open your dashboard to see your talent profile, placement readiness and job alerts.
        </p>
        <Link
          href={PRIMARY_CTA.href}
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-surface px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-hover"
        >
          {PRIMARY_CTA.label}
        </Link>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- footer ---- */

function HomeFooter() {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-sm text-muted md:flex-row md:items-center md:justify-between md:px-8">
        <div>
          <p className="font-medium text-foreground">PLACIVO</p>
          <p className="mt-1">Intelligent Campus Placement &amp; Career Preparation Platform.</p>
        </div>
        <nav className="flex flex-wrap gap-x-5 gap-y-2">
          <Link href="/dashboard" className="hover:text-foreground">
            Dashboard
          </Link>
          <Link href="/jobs" className="hover:text-foreground">
            Job Alerts
          </Link>
          <Link href="/profile" className="hover:text-foreground">
            My Profile
          </Link>
          <Link href="/resume-builder" className="hover:text-foreground">
            Resume Builder
          </Link>
        </nav>
      </div>
    </footer>
  );
}

/* -------------------------------------------------------------- shared --- */

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="max-w-2xl">
      <p className="text-xs font-semibold uppercase tracking-wide text-brand">{eyebrow}</p>
      <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-foreground sm:text-[1.75rem]">
        {title}
      </h2>
      {description && <p className="mt-2 text-sm text-muted">{description}</p>}
    </div>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      width={16}
      height={16}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="mt-0.5 shrink-0 text-brand"
      aria-hidden="true"
    >
      <path d="M4 10.5l4 4 8-9" />
    </svg>
  );
}
