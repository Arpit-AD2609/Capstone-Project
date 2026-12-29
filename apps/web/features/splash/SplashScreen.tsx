"use client";

// Full-screen splash overlay. Presentational + a small amount of JS to schedule
// the exit, honour prefers-reduced-motion, and allow the user to skip (click /
// Esc / Enter / Space). All visual timing is CSS — see splash-styles.ts.

import { useCallback, useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { PlacivoLogo } from "@/components/PlacivoLogo";
import { FeatureIcon } from "./feature-icons";
import { SPLASH_CSS } from "./splash-styles";
import {
  FLOW_PATHS,
  JOURNEY_STEPS,
  SPLASH_EXIT_MS,
  SPLASH_FEATURES,
  SPLASH_REDUCED_MS,
  SPLASH_TIMELINE_MS,
  TONE_STYLES,
  type SplashFeature,
} from "./splash-content";

// Deterministic pseudo-random particle field: same values on server and client
// so hydration never mismatches.
const PARTICLES = Array.from({ length: 14 }, (_, i) => {
  const rand = (salt: number) => {
    const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  return {
    left: `${7 + rand(1) * 86}%`,
    top: `${5 + rand(2) * 90}%`,
    size: 3 + Math.round(rand(3) * 5),
    delay: `${(rand(4) * 1.4).toFixed(2)}s`,
    dur: `${(6 + rand(5) * 5).toFixed(2)}s`,
    dx: `${(rand(6) * 16 - 8).toFixed(1)}px`,
    dy: `${(-10 - rand(7) * 16).toFixed(1)}px`,
    opacity: (0.16 + rand(8) * 0.26).toFixed(2),
    tone: i % 3,
  };
});

const PARTICLE_COLORS = ["#0f9d8f", "#4f46e5", "#7c3aed"];

type CSSVars = React.CSSProperties & Record<`--${string}`, string>;

export function SplashScreen({ onExited }: { onExited: () => void }) {
  const [exiting, setExiting] = useState(false);
  const done = useRef(false);

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    setExiting(true);
    window.setTimeout(onExited, SPLASH_EXIT_MS + 60);
  }, [onExited]);

  useEffect(() => {
    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hold = reduced ? SPLASH_REDUCED_MS : SPLASH_TIMELINE_MS;
    const timer = window.setTimeout(finish, hold);
    return () => window.clearTimeout(timer);
  }, [finish]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") finish();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finish]);

  return (
    <div
      className={clsx("plv-splash-root", exiting && "is-exiting")}
      role="status"
      aria-live="polite"
      aria-label="Loading Placivo"
      onClick={finish}
    >
      <style>{SPLASH_CSS}</style>

      <div className="plv-glow is-a" />
      <div className="plv-glow is-b" />
      <div className="plv-glow is-c" />

      {PARTICLES.map((p, i) => (
        <span
          key={i}
          className="plv-particle"
          style={
            {
              left: p.left,
              top: p.top,
              width: p.size,
              height: p.size,
              background: PARTICLE_COLORS[p.tone],
              "--d": p.delay,
              "--dur": p.dur,
              "--dx": p.dx,
              "--dy": p.dy,
              "--o": p.opacity,
            } as CSSVars
          }
        />
      ))}

      <div
        className="plv-stage"
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          boxSizing: "border-box",
          width: "100%",
          maxWidth: "64rem",
          height: "100%",
          maxHeight: "600px",
        }}
      >
        {/* career journey connectors — desktop only */}
        <svg
          className="plv-flow pointer-events-none absolute inset-0 hidden h-full w-full lg:block"
          viewBox="0 0 1000 600"
          fill="none"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          {FLOW_PATHS.map((d, i) => (
            <g key={i}>
              <path className="plv-flow-base" d={d} strokeWidth={1.5} />
              <path className="plv-flow-dash" d={d} strokeWidth={1.5} />
            </g>
          ))}
        </svg>

        {/* floating feature cards — desktop positions */}
        <div className="pointer-events-none absolute inset-0 hidden lg:block">
          {SPLASH_FEATURES.map((f, i) => (
            <div
              key={f.key}
              className="plv-card absolute w-[172px]"
              style={
                {
                  top: f.desktop.top,
                  left: f.desktop.left,
                  right: f.desktop.right,
                  "--ex": `${f.enterX}px`,
                  "--delay": `calc(var(--plv-t-cards) + ${i * 0.12}s)`,
                  "--fd": f.floatDuration,
                } as CSSVars
              }
            >
              <FeatureCard feature={f} />
            </div>
          ))}
        </div>

        {/* center column */}
        <div
          className="plv-center flex flex-col items-center text-center"
          style={
            {
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: "translate(-50%, -50%) scale(var(--plv-scale, 1))",
              boxSizing: "border-box",
              width: "100%",
              maxWidth: "30rem",
              padding: "0 1rem",
            } as CSSVars
          }
        >
          <div className="plv-logo">
            <span className="plv-ring is-1" style={{ inset: "-1.25rem" }} />
            <span className="plv-ring is-2" style={{ inset: "-2.6rem" }} />
            <PlacivoLogo size={112} capClassName="plv-cap" />
          </div>

          <h1
            className="plv-fade-up mt-6 text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            style={{ "--delay": "var(--plv-t-brand)" } as CSSVars}
          >
            PLACIVO
          </h1>
          <p
            className="plv-fade-up mt-2 max-w-[28rem] text-sm text-muted sm:text-[15px]"
            style={{ "--delay": "var(--plv-t-tagline)", textWrap: "balance" } as CSSVars}
          >
            AI-Powered Campus Placement &amp; Career Preparation Platform
          </p>

          {/* compact feature grid — tablet / mobile */}
          <div className="mt-6 grid w-full grid-cols-2 gap-2.5 sm:grid-cols-3 lg:hidden">
            {SPLASH_FEATURES.map((f, i) => (
              <div
                key={f.key}
                className="plv-card"
                style={
                  {
                    "--ex": "0px",
                    "--delay": `calc(var(--plv-t-cards) + ${i * 0.09}s)`,
                    "--fd": f.floatDuration,
                  } as CSSVars
                }
              >
                <FeatureCard feature={f} compact />
              </div>
            ))}
          </div>

          {/* subtle career journey stepper — tablet / desktop */}
          <div className="relative mt-7 hidden w-full md:block">
            <div className="absolute left-1 right-1 top-[4px] h-px bg-border" />
            <ol className="relative flex justify-between">
              {JOURNEY_STEPS.map((step, i) => (
                <li
                  key={step}
                  className="plv-step flex flex-col items-center gap-1.5"
                  style={
                    { "--delay": `calc(var(--plv-t-journey) + ${i * 0.13}s)` } as CSSVars
                  }
                >
                  <span className="plv-step-dot h-[9px] w-[9px] rounded-full" />
                  <span className="whitespace-nowrap text-[10px] font-medium leading-none tracking-tight text-muted">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* loading indicator */}
          <div className="plv-bar mt-7">
            <span className="plv-bar-fill" />
          </div>
          <p className="plv-loading mt-3 text-xs text-muted">
            Loading your career journey&hellip;
          </p>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({
  feature,
  compact,
}: {
  feature: SplashFeature;
  compact?: boolean;
}) {
  const tone = TONE_STYLES[feature.tone];
  return (
    <div
      className={clsx(
        "flex items-center gap-2.5 rounded-card border border-border bg-surface p-2.5 shadow-sm",
        compact && "flex-col gap-1.5 text-center",
      )}
    >
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
        style={{ color: tone.color, background: tone.bg }}
      >
        <FeatureIcon name={feature.key} />
      </span>
      <span className="text-[12.5px] font-medium leading-tight text-foreground">
        {feature.label}
      </span>
    </div>
  );
}
