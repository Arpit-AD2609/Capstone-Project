# M12 — Skill Gap Analyzer

Compares required job skills against the student's skills and produces a prioritized
preparation plan.

```
Required Skills vs Student Skills → matched / partially matched / missing / weak areas
```

Example:
```
✓ Java   ✓ SQL   ✓ Git
⚠ Spring Boot
✗ Docker   ✗ System Design
```

## Constraints (CLAUDE.md)
- Distinct computation over `talent-profile` + `jobs` data — its own module, feeding
  `preparation` and `analytics`.
- Semantic skill matching is AI/NLP-assisted, but the module's output (matched/missing/weak
  lists) should be reproducible/explainable, not an opaque LLM judgment.

## Module mapping
- Backend: `apps/api/src/modules/skill-gap/`
- Frontend: `apps/web/features/skill-gap/`

## Related modules
- [m03-student-talent-profile.md](m03-student-talent-profile.md), [m09-job-description-analyzer.md](m09-job-description-analyzer.md) — inputs
- [m13-preparation-roadmap.md](m13-preparation-roadmap.md) — consumes this module's output to build a roadmap
- [m20-placement-readiness-index.md](m20-placement-readiness-index.md) — skill coverage is one readiness signal

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M12 — Skill Gap Analyzer"
