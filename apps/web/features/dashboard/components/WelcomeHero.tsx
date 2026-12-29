// Restyled from the "Hi, {name} — Discover courses..." hero pattern the
// user referenced — same shape (greeting + subtitle + decorative graphic on
// a tinted banner), but Placivo's own teal/indigo brand gradient and copy
// about placement readiness/job alerts/talent profile, not courses.
export function WelcomeHero({ firstName }: { firstName: string }) {
  return (
    <div className="relative overflow-hidden rounded-card bg-gradient-to-br from-brand to-accent px-6 py-8 text-brand-foreground sm:px-10 sm:py-10">
      <div className="relative z-10 max-w-lg">
        <h1 className="text-2xl font-bold sm:text-3xl">Hi, {firstName}</h1>
        <p className="mt-2 text-sm text-brand-foreground/90 sm:text-base">
          Track your placement readiness, check job alerts, and grow your talent profile — all in one place.
        </p>
      </div>
      <GrowthGraphic className="pointer-events-none absolute -bottom-6 -right-6 h-40 w-40 opacity-90 sm:h-48 sm:w-48" />
    </div>
  );
}

function GrowthGraphic({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <circle cx="140" cy="55" r="70" fill="white" fillOpacity="0.12" />
      <circle cx="172" cy="140" r="38" fill="white" fillOpacity="0.1" />
      <circle cx="95" cy="150" r="20" fill="white" fillOpacity="0.16" />
      <path
        d="M55 115 L88 92 L118 106 L152 72"
        stroke="white"
        strokeOpacity="0.55"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="152" cy="72" r="6" fill="white" />
      <circle cx="118" cy="106" r="4" fill="white" fillOpacity="0.8" />
      <circle cx="88" cy="92" r="4" fill="white" fillOpacity="0.8" />
      <circle cx="55" cy="115" r="4" fill="white" fillOpacity="0.8" />
    </svg>
  );
}
