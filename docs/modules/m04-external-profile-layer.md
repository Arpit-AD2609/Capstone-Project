# M04 — External Profile Layer

Maintains links to (and, where supported, synchronized stats from) students' external
platform profiles.

## Platforms
- Minimum UI support: GitHub, LinkedIn, LeetCode, CodeChef, HackerRank
- Extensible: Codeforces, Kaggle, HackerEarth, portfolio/personal website, others

## External profile states
```
NOT_CONNECTED → ADDED_MANUALLY → CONNECTED → PENDING_SYNC → SYNCED → VERIFIED
                                                                    ↘ ERROR
```

## Per-platform data
- **GitHub**: username, repositories, public repos, contribution activity, languages, stars,
  forks, notable projects — display only data actually obtained.
- **LinkedIn**: profile URL, connection state, sync metadata if a permitted integration exists.
  Do not scrape LinkedIn.
- **LeetCode**: username, solved (easy/medium/hard), rating, streak, contests.
- **CodeChef**: username, rating, stars, contests, problems solved.
- **HackerRank**: username, badges, certifications, problem activity.
- The system must never fabricate these values.

## Constraints (CLAUDE.md)
- Each platform is an **integration adapter**, not a module — none owns a table or a public
  service interface; each implements the shared `ExternalProfileAdapter` interface and is
  called only by `external-profiles`.
- No module imports a third-party provider SDK (GitHub/LinkedIn/coding-platform client libs)
  outside `external-profiles/adapters/`.
- AI-extracted or API-imported profile data is never auto-marked `VERIFIED`.

## Module mapping
- Backend: `apps/api/src/modules/external-profiles/` (owns `ExternalPlatformProfile` + sync
  orchestration), with adapters in `external-profiles/adapters/{github,linkedin,leetcode,codechef,hackerrank}/`
- Frontend: `apps/web/features/external-profiles/`

## Related modules
- [m03-student-talent-profile.md](m03-student-talent-profile.md) — profile these links attach to
- [m06-student-dashboard.md](m06-student-dashboard.md) — displays synced stats

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M04 — External Profile Layer"; `docs/ARCHITECTURE.md` §9
