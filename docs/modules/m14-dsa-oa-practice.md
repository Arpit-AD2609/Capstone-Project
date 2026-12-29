# M14 — DSA / Online Assessment Practice

Coding/DSA/aptitude practice bank with performance tracking.

## Features
Coding questions, DSA questions, aptitude, company-style assessment, timed tests, topic
filters, difficulty, performance tracking.

## Topics
Arrays, Strings, Linked Lists, Stacks, Queues, Trees, Graphs, DP, Greedy, Searching, Sorting,
Hashing, Recursion, Backtracking.

## Tracked per attempt
attempted, solved, failed, time, score, difficulty, topic, accuracy.

## Constraints (CLAUDE.md)
- **DSA/OA/MCQ scoring is deterministic** — a documented formula in `apps/api`, not an AI
  responsibility (same rule as eligibility and readiness scoring).
- Shares its module with M15 (CS Fundamentals MCQ) — both are content banks + attempt records
  under one `questions` module, not two modules (avoids inventing a separate "assessments"
  boundary the spec doesn't require).

## Module mapping
- Backend: `apps/api/src/modules/questions/` (DSA/OA bank + `PracticeSession`/`PracticeAttempt`)
- Frontend: `apps/web/features/practice/`

## Related modules
- [m15-cs-fundamentals-mcq.md](m15-cs-fundamentals-mcq.md) — same backend module, different content type
- [m13-preparation-roadmap.md](m13-preparation-roadmap.md) — assigns which topics to practice
- [m20-placement-readiness-index.md](m20-placement-readiness-index.md) — DSA/OA performance is an input signal

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M14 — DSA / Online Assessment Practice"
