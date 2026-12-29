# M13 — Personalized Preparation Roadmap

For each selected opportunity, turns the skill gap into a prioritized preparation plan.

```
Job → Requirements → Student Gap → Preparation Plan
```

## Roadmap may include
DSA topics, coding problems, aptitude, OA practice, CS fundamentals, interview topics, project
revision, behavioral preparation — prioritized by job requirements and the student's current
performance.

## Constraints (CLAUDE.md)
- This is an **orchestrator module** — it owns no practice content itself; it composes
  `skill-gap` + `questions` service interfaces (per `docs/ARCHITECTURE.md` §8.1).

## Module mapping
- Backend: `apps/api/src/modules/preparation/` (orchestrator)
- Frontend: `apps/web/features/preparation/`

## Related modules
- [m12-skill-gap-analyzer.md](m12-skill-gap-analyzer.md) — gap input
- [m14-dsa-oa-practice.md](m14-dsa-oa-practice.md), [m15-cs-fundamentals-mcq.md](m15-cs-fundamentals-mcq.md) — content sources (both owned by `questions`)
- [m06-student-dashboard.md](m06-student-dashboard.md) — displays roadmap progress

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M13 — Personalized Preparation Roadmap"
