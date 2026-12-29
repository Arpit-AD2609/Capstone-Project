                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  # M02 — Student Resume-First Onboarding

The first-run experience for a new student: upload a resume, review what was extracted, fill
in the gaps, land on the dashboard.

## Required flow
```
New Student → Welcome → Upload Resume → Resume Processing → Extract Information
  → Review Extracted Information → Edit / Confirm → Add Missing Skills
  → Add External Links → Complete Academic Information → Profile Completion
  → Student Dashboard
```

## Resume upload
- Supported formats: PDF, DOCX
- Validated: extension, MIME type, size, corruption, malicious content

## Resume extraction (fields, extract only what's actually found)
- **Personal**: name, email, phone, location, portfolio
- **Education**: institution, degree, branch, university, graduation year, CGPA, percentages, academic history
- **Skills**: languages, frameworks, databases, cloud, tools, AI/ML, CS fundamentals
- **Projects**: name, description, technologies, GitHub, demo
- **Experience**: organization, role, duration, description
- **Certifications**: name, issuer, date, credential
- **Achievements**: awards, hackathons, rankings
- **Links**: GitHub, LinkedIn, coding platforms, portfolio

## Constraints (CLAUDE.md)
- File uploads go through `shared/security/file-validation.ts` (type/size checks) before ever
  reaching a parser or storage.
- Files never go through the database as blobs — metadata in Postgres, bytes through
  `shared/storage` only.
- AI-extracted data is never auto-marked `VERIFIED` — student confirms/edits before it's saved
  as their profile data (see [m23-verification-layer.md](m23-verification-layer.md)).
- This is an orchestration flow, not a standalone backend module — it composes existing modules.

## Module mapping
- Frontend: `apps/web/features/onboarding/` (composes profile/resume features; route files in
  `app/` do not contain business logic)
- Backend: `apps/api/src/modules/resumes/` (upload/parse) writes back into
  `apps/api/src/modules/talent-profile/` (and its submodules) on confirm
- AI: resume parsing/extraction goes through `shared/ai-client` → `apps/ai`

## Related modules
- [m03-student-talent-profile.md](m03-student-talent-profile.md) — where confirmed data lands
- [m05-profile-completion.md](m05-profile-completion.md) — completion % after onboarding
- [m23-verification-layer.md](m23-verification-layer.md) — verification states for extracted claims

## Full spec
`agents/PLACIVO_SRS_Report.md` § "Module M02 — Student Resume-First Onboarding"
