# M09 — Job Description Analyzer

AI-assisted extraction of structured requirements from a job description's free text.

## Extracts
role, responsibilities, required skills, preferred skills, education, degree, branch, CGPA,
certifications, experience, assessment requirements, keywords, selection rounds.

```json
{
  "role": "Software Engineer",
  "required_skills": ["Java", "DSA", "SQL"],
  "preferred_skills": ["Spring Boot"],
  "minimum_cgpa": 7.5,
  "branches": ["CSE", "CSBS", "IT"],
  "certifications": [],
  "assessment": ["Coding Test"]
}
```

Output must be structured (schema-validated), so downstream modules (eligibility, skill-gap,
resume) can consume it directly.

## Constraints (CLAUDE.md)
- AI extraction must be **validated before being used for hard eligibility decisions** — a
  schema-validation failure is a logged failure state, not a silently-accepted malformed result.
- The extracted structure is *assistive* — it never overrides the official fields the T&P Admin
  entered directly on the job (M08). If they conflict, admin-entered fields win.
- Prompts live in `apps/ai/app/prompts/<capability>/v{n}.py`, versioned — never inline in a
  service or router.
- No `apps/api` code calls an LLM SDK directly — must go through `apps/ai` via `shared/ai-client`.

## Module mapping
- AI service: `apps/ai/app/{api,services,prompts,schemas}/job-description-analysis/`
- Backend caller: `apps/api/src/modules/jobs/` (invokes via `shared/ai-client`)

## Related modules
- [m08-job-opportunity-management.md](m08-job-opportunity-management.md) — source JD, and where admin-entered fields take priority
- [m10-ai-eligibility-engine.md](m10-ai-eligibility-engine.md), [m12-skill-gap-analyzer.md](m12-skill-gap-analyzer.md) — consume the structured output

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M09 — Job Description Analyzer"
