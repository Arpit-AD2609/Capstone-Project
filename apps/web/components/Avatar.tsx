// Generic initial-letter avatar — zero domain knowledge (caller supplies the
// letter). Used by both the student TopBar and the admin layout header, in
// place of what a real login would later replace with a profile photo.
export function Avatar({ letter }: { letter: string }) {
  return (
    <div
      className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-brand to-accent text-sm font-semibold text-brand-foreground shadow-sm ring-2 ring-surface"
      aria-hidden="true"
    >
      {letter}
    </div>
  );
}
