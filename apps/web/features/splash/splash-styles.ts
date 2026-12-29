// All splash animation CSS, injected once by <SplashScreen> via a <style> tag.
// Every selector is namespaced under `.plv-splash-root` so nothing here can
// leak into the rest of the app. Removing the splash = deleting this folder;
// no global stylesheet is touched.
//
// Animation strategy: a single mount drives a pure-CSS timeline. Elements sit
// at their start state and animate in on `animation-delay`. Only `opacity` and
// `transform` are animated (compositor-friendly, 60fps). JS only schedules the
// exit and honours prefers-reduced-motion.

export const SPLASH_CSS = `
.plv-splash-root {
  --plv-t-logo: .30s;
  --plv-t-ring: .55s;
  --plv-t-cap: .60s;
  --plv-t-brand: .85s;
  --plv-t-tagline: 1.15s;
  --plv-t-cards: 1.25s;
  --plv-t-journey: 1.85s;
  --plv-t-progress: 2.35s;
  --plv-exit: .4s;

  position: fixed;
  inset: 0;
  z-index: 100;
  background: hsl(var(--bg));
  overflow: hidden;
  animation: plv-root-in .4s ease both;
}

/* Layout for .plv-stage / .plv-center is set via inline styles in the
   component (immune to cascade surprises). Only the short-screen scale hook
   lives here. */
@media (max-height: 620px) {
  .plv-center { --plv-scale: .82; }
}

.plv-splash-root.is-exiting {
  animation: plv-root-out var(--plv-exit) ease forwards;
  pointer-events: none;
}
@keyframes plv-root-in { from { opacity: 0 } to { opacity: 1 } }
@keyframes plv-root-out { from { opacity: 1 } to { opacity: 0; visibility: hidden } }

/* ---- ambient glow ------------------------------------------------------ */
.plv-glow {
  position: absolute;
  border-radius: 9999px;
  opacity: 0;
  pointer-events: none;
  will-change: transform, opacity;
}
.plv-glow.is-a {
  width: 44rem; height: 44rem; top: -15rem; left: -13rem;
  background: radial-gradient(circle at center, hsla(243, 75%, 62%, .16), transparent 68%);
  animation: plv-glow-in 1s ease .05s forwards, plv-drift-a 16s ease-in-out 1s infinite;
}
.plv-glow.is-b {
  width: 40rem; height: 40rem; bottom: -14rem; right: -12rem;
  background: radial-gradient(circle at center, hsla(168, 76%, 44%, .15), transparent 68%);
  animation: plv-glow-in 1s ease .2s forwards, plv-drift-b 19s ease-in-out 1s infinite;
}
.plv-glow.is-c {
  width: 26rem; height: 26rem; top: 26%; left: 50%; margin-left: -13rem;
  background: radial-gradient(circle at center, hsla(266, 85%, 62%, .10), transparent 70%);
  animation: plv-glow-in 1.2s ease .1s forwards;
}
@keyframes plv-glow-in { to { opacity: 1 } }
@keyframes plv-drift-a { 0%, 100% { transform: translate(0, 0) } 50% { transform: translate(28px, 20px) } }
@keyframes plv-drift-b { 0%, 100% { transform: translate(0, 0) } 50% { transform: translate(-24px, -16px) } }

/* ---- floating particles ---------------------------------------------- */
.plv-particle {
  position: absolute;
  border-radius: 9999px;
  opacity: 0;
  will-change: transform, opacity;
  animation:
    plv-particle-in .9s ease var(--d, 0s) forwards,
    plv-particle-float var(--dur, 7s) ease-in-out var(--d, 0s) infinite;
}
@keyframes plv-particle-in { to { opacity: var(--o, .5) } }
@keyframes plv-particle-float {
  0%, 100% { transform: translate3d(0, 0, 0) }
  50% { transform: translate3d(var(--dx, 8px), var(--dy, -16px), 0) }
}

/* ---- logo ----------------------------------------------------------- */
.plv-logo {
  position: relative;
  opacity: 0;
  transform: translateY(14px) scale(.86);
  will-change: transform, opacity;
  animation: plv-logo-in .7s cubic-bezier(.22, 1, .36, 1) var(--plv-t-logo) forwards;
}
@keyframes plv-logo-in { to { opacity: 1; transform: translateY(0) scale(1) } }

.plv-ring {
  position: absolute;
  border-radius: 9999px;
  border: 1px solid hsl(var(--brand) / .35);
  opacity: 0;
  will-change: transform, opacity;
}
.plv-ring.is-1 {
  animation: plv-ring-in .6s ease var(--plv-t-ring) forwards,
             plv-ring-pulse 3.2s ease-in-out calc(var(--plv-t-ring) + .6s) infinite;
}
.plv-ring.is-2 {
  animation: plv-ring-in .6s ease calc(var(--plv-t-ring) + .15s) forwards,
             plv-ring-pulse 3.6s ease-in-out calc(var(--plv-t-ring) + 1s) infinite;
}
@keyframes plv-ring-in { to { opacity: .8 } }
@keyframes plv-ring-pulse {
  0%, 100% { transform: scale(1); opacity: .45 }
  50% { transform: scale(1.11); opacity: .12 }
}

.plv-cap {
  transform-box: fill-box;
  transform-origin: center;
  opacity: 0;
  animation: plv-cap-in .55s cubic-bezier(.22, 1, .36, 1) var(--plv-t-cap) forwards;
}
@keyframes plv-cap-in {
  from { opacity: 0; transform: translateY(-7px) rotate(-9deg) }
  to { opacity: 1; transform: translateY(0) rotate(0) }
}

/* ---- staggered text ------------------------------------------------- */
.plv-fade-up {
  opacity: 0;
  transform: translateY(10px);
  animation: plv-fade-up .6s cubic-bezier(.22, 1, .36, 1) var(--delay, 0s) forwards;
}
@keyframes plv-fade-up { to { opacity: 1; transform: translateY(0) } }

/* ---- feature cards ------------------------------------------------- */
.plv-card {
  opacity: 0;
  transform: translate(var(--ex, 0), 10px);
  will-change: transform, opacity;
  animation:
    plv-card-in .7s cubic-bezier(.22, 1, .36, 1) var(--delay, 1.3s) forwards,
    plv-card-float var(--fd, 5s) ease-in-out calc(var(--delay, 1.3s) + .8s) infinite;
}
@keyframes plv-card-in { to { opacity: 1; transform: translate(0, 0) } }
@keyframes plv-card-float { 0%, 100% { transform: translateY(0) } 50% { transform: translateY(-7px) } }

/* ---- career journey flow ----------------------------------------- */
.plv-flow path { opacity: 0; animation: plv-flow-in .8s ease var(--plv-t-journey) forwards; }
.plv-flow .plv-flow-base { stroke: hsl(var(--brand) / .09); }
.plv-flow .plv-flow-dash {
  stroke: hsl(var(--brand) / .4);
  stroke-dasharray: 3 13;
  animation:
    plv-flow-in .8s ease var(--plv-t-journey) forwards,
    plv-flow-move 1.6s linear calc(var(--plv-t-journey) + .3s) infinite;
}
@keyframes plv-flow-in { to { opacity: 1 } }
@keyframes plv-flow-move { to { stroke-dashoffset: -32 } }

/* ---- journey stepper -------------------------------------------- */
.plv-step { opacity: 0; animation: plv-fade-up .5s ease var(--delay) forwards; }
.plv-step-dot {
  background: hsl(var(--border));
  animation: plv-dot-in .45s ease var(--delay) forwards;
}
@keyframes plv-dot-in { to { background: hsl(var(--brand)); transform: scale(1.25) } }

/* ---- progress ------------------------------------------------- */
.plv-bar {
  position: relative;
  height: 4px;
  width: min(260px, 74vw);
  border-radius: 9999px;
  background: hsl(var(--surface-hover));
  overflow: hidden;
  opacity: 0;
  animation: plv-fade-in .4s ease calc(var(--plv-t-progress) - .2s) forwards;
}
.plv-bar-fill {
  position: absolute;
  inset: 0 auto 0 0;
  width: 0;
  border-radius: 9999px;
  background: linear-gradient(90deg, #0f9d8f, #4f46e5, #7c3aed);
  animation: plv-progress 1.15s cubic-bezier(.4, 0, .2, 1) var(--plv-t-progress) forwards;
}
@keyframes plv-progress { to { width: 100% } }
.plv-loading {
  opacity: 0;
  animation: plv-fade-in .5s ease calc(var(--plv-t-progress) + .1s) forwards;
}
@keyframes plv-fade-in { to { opacity: 1 } }

/* ---- reduced motion: calm static frame -------------------- */
@media (prefers-reduced-motion: reduce) {
  .plv-splash-root, .plv-splash-root * {
    animation-duration: .001s !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: .001s !important;
  }
  .plv-splash-root { animation: plv-root-in .2s ease both; }
  .plv-splash-root.is-exiting { animation: plv-root-out .3s ease forwards; }
  .plv-glow, .plv-flow path, .plv-ring.is-1 { opacity: 1 !important; }
  .plv-logo, .plv-fade-up, .plv-card, .plv-step, .plv-cap, .plv-particle {
    opacity: 1 !important;
    transform: none !important;
  }
  .plv-bar-fill { width: 100% !important; }
}
`;
