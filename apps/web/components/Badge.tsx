import clsx from "clsx";
import type { VerificationStatus } from "@placivo/enums-constants";

type Tone = "neutral" | "success" | "warning" | "danger" | "brand";

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: React.ReactNode }) {
  const toneClasses: Record<Tone, string> = {
    neutral: "bg-surface-hover text-muted ring-border",
    success: "bg-success/10 text-success ring-success/25",
    warning: "bg-warning/10 text-warning ring-warning/25",
    danger: "bg-danger/10 text-danger ring-danger/25",
    brand: "bg-brand/10 text-brand ring-brand/25",
  };

  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset",
        toneClasses[tone],
      )}
    >
      {children}
    </span>
  );
}

const VERIFICATION_TONE: Record<VerificationStatus, Tone> = {
  UNVERIFIED: "neutral",
  PENDING_VERIFICATION: "warning",
  VERIFIED: "success",
  REJECTED: "danger",
  EXPIRED: "danger",
};

const VERIFICATION_LABEL: Record<VerificationStatus, string> = {
  UNVERIFIED: "Unverified",
  PENDING_VERIFICATION: "Pending review",
  VERIFIED: "Verified",
  REJECTED: "Rejected",
  EXPIRED: "Expired",
};

// Uploading a document is never the same as it being verified — this badge
// is the one place that distinction is rendered, reused everywhere a
// verifiable claim (certification, hackathon, external profile) is shown.
export function VerificationBadge({ status }: { status: VerificationStatus }) {
  return <Badge tone={VERIFICATION_TONE[status]}>{VERIFICATION_LABEL[status]}</Badge>;
}
