import type { GeneratedResume } from "@/features/student-profile/types";

// Shared building blocks for the resume templates. Every template is
// deterministic black-on-white (ATS-safe) and takes the same GeneratedResume.
export type ResumeProps = { resume: GeneratedResume };

export function contactLine(resume: GeneratedResume): string[] {
  const { header } = resume;
  return [header.phone, header.email, header.location, ...header.links.map((l) => l.url)].filter(
    (v): v is string => !!v,
  );
}

export function hasAnySection(resume: GeneratedResume): boolean {
  return (
    resume.education.length > 0 ||
    resume.experience.length > 0 ||
    resume.projects.length > 0 ||
    resume.skills.length > 0 ||
    resume.achievements.length > 0 ||
    resume.certifications.length > 0
  );
}
