"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/Button";
import { ProgressBar } from "@/components/ProgressBar";
import { useCompleteness } from "@/features/student-profile/hooks";
import type { ResumeVersion } from "@/features/student-profile/types";
import { STEP_TITLES, type OnboardingStepKey } from "../steps";
import { WelcomeStep } from "./WelcomeStep";
import { ResumeProcessingStep } from "./ResumeProcessingStep";
import { ProfileReviewStep } from "./ProfileReviewStep";
import { StrongerProfileTransition } from "./StrongerProfileTransition";
import { ManualSkillsStep } from "./ManualSkillsStep";
import { ExternalLinksStep } from "./ExternalLinksStep";
import { MissingAcademicInfoStep } from "./MissingAcademicInfoStep";
import { CompletionStep } from "./CompletionStep";

// A branchable state machine, not a flat step index — "Skip" from Welcome and
// a failed extraction both jump straight to "skills", which a plain
// index++/index-- Back/Next can't represent once steps are conditionally
// skipped. `history` records the steps actually visited, so Back always
// returns to the right place regardless of which path was taken.
export function OnboardingFlow() {
  const router = useRouter();
  const completeness = useCompleteness();

  const [step, setStep] = useState<OnboardingStepKey>("welcome");
  const [history, setHistory] = useState<OnboardingStepKey[]>([]);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [reviewResumeId, setReviewResumeId] = useState<string | null>(null);

  function goTo(next: OnboardingStepKey) {
    setHistory((h) => [...h, step]);
    setStep(next);
  }

  function goBack() {
    setHistory((h) => {
      if (h.length === 0) return h;
      const prev = h[h.length - 1];
      setStep(prev);
      return h.slice(0, -1);
    });
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-foreground">Set up your career profile</h1>
        <p className="text-sm text-muted">{STEP_TITLES[step]}</p>
        <ProgressBar
          value={completeness.data?.overallPercentage ?? 0}
          label="Overall profile completion"
          className="mt-3"
        />
      </div>

      {step === "welcome" && (
        <WelcomeStep
          onFileSelected={(file) => {
            setPendingFile(file);
            goTo("processing");
          }}
          onSkip={() => goTo("skills")}
        />
      )}

      {step === "processing" && pendingFile && (
        <ResumeProcessingStep
          file={pendingFile}
          onSuccess={(resume: ResumeVersion) => {
            setReviewResumeId(resume.id);
            goTo("review");
          }}
          onFailedSkip={() => goTo("skills")}
          onRetry={() => goTo("welcome")}
        />
      )}

      {step === "review" && reviewResumeId && (
        <ProfileReviewStep resumeId={reviewResumeId} onConfirmed={() => goTo("transition")} />
      )}

      {step === "transition" && <StrongerProfileTransition onContinue={() => goTo("skills")} />}

      {step === "skills" && <ManualSkillsStep onNext={() => goTo("links")} onSkip={() => goTo("links")} />}

      {step === "links" && <ExternalLinksStep onNext={() => goTo("academic")} onSkip={() => goTo("academic")} />}

      {step === "academic" && (
        <MissingAcademicInfoStep onNext={() => goTo("completion")} onSkip={() => goTo("completion")} />
      )}

      {step === "completion" && <CompletionStep onFinish={() => router.push("/dashboard")} />}

      {step !== "processing" && history.length > 0 && (
        <div>
          <Button variant="ghost" size="sm" onClick={goBack}>
            Back
          </Button>
        </div>
      )}
    </div>
  );
}
