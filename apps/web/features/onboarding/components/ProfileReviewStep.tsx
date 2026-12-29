"use client";

import { PendingExtractionReview } from "@/features/student-profile/components/ResumeAutoFill";

// Reuses the real review-and-edit-and-confirm UI (also shared with
// /profile/resumes) rather than a second implementation — confirm and
// discard both call onDone/onConfirmed, so either path advances the wizard.
export function ProfileReviewStep({ resumeId, onConfirmed }: { resumeId: string; onConfirmed: () => void }) {
  return <PendingExtractionReview resumeId={resumeId} onDone={onConfirmed} />;
}
