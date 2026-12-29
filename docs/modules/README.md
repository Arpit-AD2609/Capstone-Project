# PLACIVO Module Docs — Index

One file per SRS module (`agents/PLACIVO_SRS_Report.md` §7, M01–M24). Each file is a short,
overview-level summary — responsibilities, key states/rules, and where the module lives in
the repo — so an AI agent or contributor can read only the module(s) relevant to a task instead
of the full SRS or ARCHITECTURE.md.

For full requirement detail, read the linked SRS section. For dependency/import rules, see
`CLAUDE.md` §2 and `docs/ARCHITECTURE.md` §8/§18.

| # | Module | File |
|---|---|---|
| M01 | Authentication & Authorization | [m01-authentication-authorization.md](m01-authentication-authorization.md) |
| M02 | Student Resume-First Onboarding | [m02-student-onboarding.md](m02-student-onboarding.md) |
| M03 | Student Talent Profile | [m03-student-talent-profile.md](m03-student-talent-profile.md) |
| M04 | External Profile Layer | [m04-external-profile-layer.md](m04-external-profile-layer.md) |
| M05 | Profile Completion | [m05-profile-completion.md](m05-profile-completion.md) |
| M06 | Student Dashboard | [m06-student-dashboard.md](m06-student-dashboard.md) |
| M07 | Company Management | [m07-company-management.md](m07-company-management.md) |
| M08 | Job / Placement Opportunity Management | [m08-job-opportunity-management.md](m08-job-opportunity-management.md) |
| M09 | Job Description Analyzer | [m09-job-description-analyzer.md](m09-job-description-analyzer.md) |
| M10 | AI Eligibility Engine | [m10-ai-eligibility-engine.md](m10-ai-eligibility-engine.md) |
| M11 | Job-Specific ATS Resume Builder | [m11-ats-resume-builder.md](m11-ats-resume-builder.md) |
| M12 | Skill Gap Analyzer | [m12-skill-gap-analyzer.md](m12-skill-gap-analyzer.md) |
| M13 | Personalized Preparation Roadmap | [m13-preparation-roadmap.md](m13-preparation-roadmap.md) |
| M14 | DSA / Online Assessment Practice | [m14-dsa-oa-practice.md](m14-dsa-oa-practice.md) |
| M15 | CS Fundamentals MCQ | [m15-cs-fundamentals-mcq.md](m15-cs-fundamentals-mcq.md) |
| M16 | AI Mock Interview | [m16-ai-mock-interview.md](m16-ai-mock-interview.md) |
| M17 | Placement Chatbot | [m17-placement-chatbot.md](m17-placement-chatbot.md) |
| M18 | Notifications | [m18-notifications.md](m18-notifications.md) |
| M19 | Applications & Placement Tracking | [m19-applications-tracking.md](m19-applications-tracking.md) |
| M20 | Placement Readiness Index | [m20-placement-readiness-index.md](m20-placement-readiness-index.md) |
| M21 | Student Analytics | [m21-student-analytics.md](m21-student-analytics.md) |
| M22 | T&P Analytics | [m22-tp-analytics.md](m22-tp-analytics.md) |
| M23 | Verification Layer | [m23-verification-layer.md](m23-verification-layer.md) |
| M24 | Audit & Activity Logging | [m24-audit-logging.md](m24-audit-logging.md) |

## How to use this index (for an AI agent)

1. Identify which module(s) the task touches from the table above.
2. Read only that module's file — not the whole SRS, not `ARCHITECTURE.md`.
3. If the task needs full requirement text, follow the file's "Full spec" pointer into
   `agents/PLACIVO_SRS_Report.md`.
4. If the task needs dependency/import boundaries, read `CLAUDE.md` §2, not this index.
