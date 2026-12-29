import { PROFILE_COMPLETENESS_CATEGORIES, type ProfileCompletenessCategory } from "@placivo/enums-constants";
import { studentsService } from "../../students";
import { academicService } from "../academic";
import { skillsService } from "../skills";
import { projectsService } from "../projects";
import { experienceService } from "../experience";
import { certificationsService } from "../certifications";
import { hackathonsService } from "../hackathons";
import { openSourceService } from "../open-source";
import { externalProfilesService } from "../../external-profiles";
import { resumesService } from "../../resumes";

// TALENT-015 — Profile Completeness scoring. Deterministic and documented,
// per PROJECT_SPECIFICATION.md FR-213 / §7 ("no AI, no arbitrary numbers").
// Equal weight across the *required* categories = 100. Weights are a named
// constant, not a magic number, so they're easy to revisit with the T&P
// Cell (see PROJECT_SPECIFICATION.md §17 open question 14).
//
// OPEN_SOURCE is tracked and shown in the breakdown but doesn't count toward
// the required weight — most students have no open-source history, and per
// the spec's own NFR ("a student with no GitHub account must not be
// penalized as if that were evidence of weak skill" — the same "absence of
// evidence is not negative" principle applies here), it shouldn't drag the
// score down like a required category would.
const REQUIRED_CATEGORIES = PROFILE_COMPLETENESS_CATEGORIES.filter((c) => c !== "OPEN_SOURCE");
const WEIGHT_PER_CATEGORY = 100 / REQUIRED_CATEGORIES.length;

// Simplification vs. the roadmap's TALENT-015 card: this computes the score
// on every request rather than persisting it to a ProfileCompletenessScore
// table. For a single student's profile this is cheap (a handful of small
// COUNT queries); caching is deferred to PERF-002 once real load exists.

export interface CompletenessBreakdown {
  category: ProfileCompletenessCategory;
  percentage: number; // 0-100, this category's own completion
  pointsEarned: number; // this category's contribution to the overall score
}

export const completenessService = {
  async compute(studentId: string) {
    const student = await studentsService.getProfile(studentId);
    const [
      academic,
      skillCount,
      projectCount,
      experienceCount,
      certificationCount,
      hackathonCount,
      openSourceCount,
      externalProfiles,
      resumeCount,
    ] = await Promise.all([
      academicService.getAcademicHistory(studentId),
      skillsService.count(studentId),
      projectsService.count(studentId),
      experienceService.count(studentId),
      certificationsService.count(studentId),
      hackathonsService.count(studentId),
      openSourceService.count(studentId),
      externalProfilesService.list(studentId),
      resumesService.count(studentId),
    ]);

    const basicInfoFields = [
      student.fullName,
      student.phone,
      student.location,
      student.college,
      student.degree,
      student.branch,
      student.graduationYear,
    ];
    const basicInfoFilled = basicInfoFields.filter((v) => v !== null && v !== undefined && v !== "").length;

    const breakdown: CompletenessBreakdown[] = [
      pct("BASIC_INFO", basicInfoFilled / basicInfoFields.length),
      pct("ACADEMIC", academic.semesters.length > 0 ? 1 : 0),
      pct("SKILLS", Math.min(skillCount, 3) / 3),
      pct("PROJECTS", projectCount > 0 ? 1 : 0),
      pct("EXPERIENCE", experienceCount > 0 ? 1 : 0),
      pct("EXTERNAL_PROFILES", Math.min(externalProfiles.length, 2) / 2),
      pct("CERTIFICATIONS", certificationCount > 0 ? 1 : 0),
      pct("HACKATHONS", hackathonCount > 0 ? 1 : 0),
      // weight 0 — optional, see REQUIRED_CATEGORIES above.
      pct("OPEN_SOURCE", openSourceCount > 0 ? 1 : 0, 0),
      pct("RESUME", resumeCount > 0 ? 1 : 0),
    ];

    const overallPercentage = Math.round(breakdown.reduce((sum, b) => sum + b.pointsEarned, 0));

    return { overallPercentage, breakdown };
  },
};

function pct(category: ProfileCompletenessCategory, fraction: number, weight = WEIGHT_PER_CATEGORY): CompletenessBreakdown {
  const clamped = Math.max(0, Math.min(1, fraction));
  return {
    category,
    percentage: Math.round(clamped * 100),
    pointsEarned: clamped * weight,
  };
}
