"use client";

import { useRef } from "react";
import { Card, CardHeader } from "@/components/Card";
import { Button } from "@/components/Button";

// Deliberately shows nothing but the upload CTA — no skills, no external
// links, no academic form. The resume is the starting point, not one of
// several fields on a big first screen.
export function WelcomeStep({
  onFileSelected,
  onSkip,
}: {
  onFileSelected: (file: File) => void;
  onSkip: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <Card>
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <CardHeader title="Welcome to PLACIVO 👋" description="Let's build your career profile." />
        <p className="max-w-sm text-sm text-muted">
          Start by uploading your latest resume — it helps us automatically draft your initial
          student profile. Your resume is stored securely and only used to build your profile.
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.docx"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFileSelected(file);
          }}
        />
        <Button onClick={() => fileInputRef.current?.click()}>Upload Resume</Button>
        <p className="text-xs text-muted">Supported: PDF / DOCX</p>

        <button type="button" className="text-xs text-muted underline hover:text-foreground" onClick={onSkip}>
          Skip — I&apos;ll fill in my profile manually
        </button>
      </div>
    </Card>
  );
}
