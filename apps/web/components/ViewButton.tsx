"use client";

import { EyeIcon } from "./EyeIcon";

// Icon-only "view" trigger for certificates/hackathon proof/resumes — pairs
// with PreviewModal. A plain <button> is keyboard-operable by default;
// `title` gives a native hover tooltip and `aria-label` gives screen readers
// a description specific to what's being viewed (e.g. "View certificate: AWS").
export function ViewButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title="View"
      aria-label={label}
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-hover hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
    >
      <EyeIcon className="h-4 w-4" />
    </button>
  );
}
