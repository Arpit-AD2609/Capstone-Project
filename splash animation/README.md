# PLACIVO Splash Animation

An isolated, opt-out splash / opening animation for the PLACIVO web app.

## Where the code lives

`ChatGPT Image ....png` in this folder is the **visual reference** used to design
the splash.

The implementation lives in **`apps/web/features/splash/`**. It was placed there
(not in this folder) because Next.js / pnpm cannot resolve `react` for `.tsx`
files outside `apps/web`, and because `CLAUDE.md` §11 requires new frontend
domain code to live under `apps/web/features/<domain>/`. It is still fully
self-contained and removable — see "Removing it" below.

| File (`apps/web/features/splash/`) | Purpose |
|---|---|
| `SplashGate.tsx` | Decides whether the splash plays (once per browser session) and renders it as an overlay on top of its children. Public entry via `index.ts`. |
| `SplashScreen.tsx` | The full-screen overlay: glow, particles, logo, brand, feature cards, journey flow, progress bar, exit. |
| `feature-icons.tsx` | Six line icons for the feature cards (SVG, no icon library). |
| `splash-styles.ts` | All splash CSS as a string, injected once via a `<style>` tag. Every selector is namespaced under `.plv-splash-root`. |
| `splash-content.ts` | Copy, feature list, journey steps, timings, storage key. |
| `index.ts` | Barrel — exports `SplashGate` only. |

The PLACIVO "P" mark itself lives in `apps/web/components/PlacivoLogo.tsx`
(shared with the Home hero); the splash passes `capClassName="plv-cap"` to
animate the cap.

## How it hooks into the app

One edit: `apps/web/app/page.tsx` (the public Home page) wraps its content with
`<SplashGate>` (imported as `@/features/splash`). The splash plays **only on the
Home page** (`/`) — never on the dashboard or any other route. No config, no
global CSS, no new dependency.

## Flow

1. `app/page.tsx` renders `<SplashGate><HomePage /></SplashGate>`. The Home page
   **always mounts underneath** — routing and navigation are never blocked.
2. On first paint the splash is included in the markup, so a first-time visitor
   never sees a flash of the Home page first. A returning visitor (this session
   already saw it — `sessionStorage["placivo-splash-seen"]`) has it retracted on
   mount, before the browser paints anything meaningful. Because the flag is
   session-wide, navigating Home → Dashboard → Home does not replay it.
3. `SplashScreen` runs a pure-CSS timeline (~3.6s), then fades out (~0.4s) and
   calls back. `SplashGate` unmounts it and sets the session flag. No reload,
   no navigation.
4. The user can skip at any time: click anywhere, or press `Esc` / `Enter` /
   `Space`.
5. `prefers-reduced-motion: reduce` → a calm static frame for ~0.65s, then exit.

## Timeline (approx)

| Time | Element |
|---|---|
| 0.0–0.4s | overlay + ambient glow fade in, particles appear |
| 0.3–1.0s | logo scale / fade / rise + pulsing rings + cap drop |
| 0.85–1.5s | "PLACIVO" then the tagline (staggered) |
| 1.25–2.3s | six feature cards fade / slide into place, then idle-float |
| 1.85–2.8s | career-journey connectors animate; journey stepper lights up L→R |
| 2.35–3.5s | progress bar fills, "Loading your career journey…" |
| 3.6–4.0s | splash fades out, app revealed underneath |

## Removing it

1. Delete `apps/web/features/splash/`.
2. In `apps/web/app/page.tsx`: remove the `SplashGate` import and render
   `<HomePage />` directly.

`apps/web/components/PlacivoLogo.tsx` is shared with the Home page — leave it.
Nothing else references the splash.
