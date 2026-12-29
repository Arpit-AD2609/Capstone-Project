# M15 — CS Fundamentals MCQ

Topic-wise multiple-choice practice for core CS subjects.

## Topics
DBMS, Operating Systems, Computer Networks, OOP, Software Engineering, Computer Architecture,
SQL, Data Structures, Algorithms.

## Features
Topic-wise practice, difficulty, timed quiz, adaptive practice, explanations, score, accuracy,
weak-topic detection.

## Constraints (CLAUDE.md)
- MCQ scoring is deterministic, per the same rule as DSA/OA (§5 of CLAUDE.md) — not an AI
  responsibility.
- Shares its backend module with M14 (DSA/OA Practice) — both are content banks + attempt
  records under `questions`, not separate modules.

## Module mapping
- Backend: `apps/api/src/modules/questions/` (MCQ bank + `MCQAttempt`)
- Frontend: `apps/web/features/practice/` (CS fundamentals tab/section)

## Related modules
- [m14-dsa-oa-practice.md](m14-dsa-oa-practice.md) — same backend module
- [m13-preparation-roadmap.md](m13-preparation-roadmap.md) — assigns which topics to practice

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M15 — CS Fundamentals MCQ"
