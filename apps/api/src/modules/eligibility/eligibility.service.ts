import { studentsService } from "../students";
import { skillsService } from "../talent-profile/skills";
import { certificationsService } from "../talent-profile/certifications";
import { jobsService } from "../jobs";

export interface EligibilityCriterionResult {
  label: string;
  satisfied: boolean;
  detail: string;
}

interface StudentEligibilityFields {
  branch: string | null;
  currentCgpa: number | null;
  activeBacklogs: number;
  graduationYear: number | null;
}

interface JobEligibilityFields {
  eligibleBranches: string[];
  minCgpa: number | null;
  maxActiveBacklogs: number | null;
  minGraduationYear: number | null;
  maxGraduationYear: number | null;
}

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

// Deterministic only, per CLAUDE.md §5: hard eligibility criteria (branch,
// CGPA, backlog, graduation year) are never AI-decided. Skills/certifications
// are reported separately as a skill gap below, not folded into
// `isEligible` — PROJECT_SPECIFICATION.md §5.6 keeps the Eligibility Engine
// and Skill Gap Analyzer as distinct concepts even though this pass
// implements both as one deterministic computation (no LLM involved either way).
function evaluateCriteria(
  student: StudentEligibilityFields,
  job: JobEligibilityFields,
): EligibilityCriterionResult[] {
  const criteria: EligibilityCriterionResult[] = [];

  if (job.eligibleBranches.length > 0) {
    // Substring match, not exact-equality: student.branch is often stored as
    // a full name with an abbreviation, e.g. "Computer Science and Business
    // Systems (CSBS)", while a job's eligibleBranches are usually short
    // codes like "CSBS" — still deterministic (no fuzzy/AI matching), just
    // tolerant of that real data shape (found via a live smoke test).
    const satisfied =
      student.branch != null &&
      job.eligibleBranches.some((b) => {
        const jobBranch = normalize(b);
        const studentBranch = normalize(student.branch!);
        return studentBranch === jobBranch || studentBranch.includes(jobBranch) || jobBranch.includes(studentBranch);
      });
    criteria.push({
      label: "Branch",
      satisfied,
      detail: satisfied
        ? `${student.branch} is eligible`
        : `Requires one of: ${job.eligibleBranches.join(", ")}${
            student.branch ? ` — you are ${student.branch}` : " — your branch is not on file"
          }`,
    });
  }

  if (job.minCgpa != null) {
    const satisfied = student.currentCgpa != null && student.currentCgpa >= job.minCgpa;
    criteria.push({
      label: "Minimum CGPA",
      satisfied,
      detail:
        student.currentCgpa != null
          ? `Requires ≥ ${job.minCgpa}, you have ${student.currentCgpa}`
          : `Requires ≥ ${job.minCgpa} — your CGPA is not on file`,
    });
  }

  if (job.maxActiveBacklogs != null) {
    const satisfied = student.activeBacklogs <= job.maxActiveBacklogs;
    criteria.push({
      label: "Active backlogs",
      satisfied,
      detail: `Requires ≤ ${job.maxActiveBacklogs}, you have ${student.activeBacklogs}`,
    });
  }

  if (job.minGraduationYear != null || job.maxGraduationYear != null) {
    const min = job.minGraduationYear ?? -Infinity;
    const max = job.maxGraduationYear ?? Infinity;
    const satisfied = student.graduationYear != null && student.graduationYear >= min && student.graduationYear <= max;
    const range = [job.minGraduationYear, job.maxGraduationYear].filter((v) => v != null).join("–");
    criteria.push({
      label: "Graduation year",
      satisfied,
      detail:
        student.graduationYear != null
          ? `Requires ${range}, you are ${student.graduationYear}`
          : `Requires ${range} — your graduation year is not on file`,
    });
  }

  return criteria;
}

export const eligibilityService = {
  // Owns no tables of its own — reads Job (via `jobs`) and the student's
  // profile/skills/certifications (via `students`/`talent-profile`
  // submodules' public interfaces only), per ARCHITECTURE.md §6.3. No
  // EligibilityResult is persisted; this recomputes on every call, which is
  // fine at this data volume and avoids building a cache-invalidation story
  // for a feature that has no consumer of stored history yet.
  async listJobsForStudent(studentId: string) {
    const [student, jobs, skills, certifications] = await Promise.all([
      studentsService.getProfile(studentId),
      jobsService.list({ status: "PUBLISHED" }),
      skillsService.list(studentId),
      certificationsService.list(studentId),
    ]);

    const studentSkillNames = new Set(skills.map((s) => normalize(s.name)));
    const studentCertNames = new Set(certifications.map((c) => normalize(c.name)));

    return jobs.map((job) => {
      const criteria = evaluateCriteria(student, job);
      const isEligible = criteria.every((c) => c.satisfied);

      const matchedSkills = job.requiredSkills.filter((skill) => studentSkillNames.has(normalize(skill)));
      const missingSkills = job.requiredSkills.filter((skill) => !studentSkillNames.has(normalize(skill)));
      const missingCertifications = job.requiredCertifications.filter((cert) => !studentCertNames.has(normalize(cert)));

      return {
        job,
        eligibility: { isEligible, criteria },
        skillGap: { matchedSkills, missingSkills, missingCertifications },
      };
    });
  },
};
