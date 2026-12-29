# PLACIVO — Master Project Specification

**Status:** Draft v1.1 — derived from `Capestone Document1 (1).pdf` (Project Proposal Submission Document, AY 2026–2027), updated with the official Comprehensive Student Talent Profile requirement set (v1.1 changes marked **[NEW REQUIREMENT]** throughout; nothing from v1.0 was removed).
**Purpose of this document:** This is the master technical interpretation of the original proposal. It translates the proposal's narrative requirements into traceable functional/non-functional requirements, modules, workflows, data model, API surface, security posture, AI architecture, and an MVP boundary. It does **not** contain application code, schemas, or boilerplate — that is Phase 2 (repository architecture), which follows this document.

**Legend used throughout this document:**
- **[SOURCE]** — directly stated or strongly implied in the proposal document.
- **[ASSUMPTION]** — not stated in the proposal; a reasonable default chosen to make the spec buildable. Must be revisited with the team/guide.
- **[DESIGN DECISION]** — a concrete engineering choice made where the proposal left options open (e.g., "MongoDB or PostgreSQL").
- **[OPEN QUESTION]** — requires a decision from the user, project guide, or T&P Cell before implementation should proceed on that item.

---

## 1. Project Overview

### 1.1 Project Name
**Placivo** — An Intelligent Campus Placement & Career Preparation Platform. [SOURCE]

### 1.2 Purpose
Placivo centralizes official campus placement opportunities (published by a college's Training & Placement Cell) and pairs every opportunity with AI-assisted, job-specific preparation: eligibility checking, resume optimization, skill-gap analysis, DSA/OA/MCQ practice, mock interviews, and placement analytics. [SOURCE]

The platform's second pillar, formalized in this revision, is a **comprehensive Student Talent Profile** — a unified digital career record combining academic history, technical skills, projects, GitHub/LinkedIn/coding-platform presence, open-source contributions, hackathons, certifications, resume history, work/internship experience, and assessment/interview performance. This profile becomes the single source of student career information consumed by every AI module (eligibility, resume generation, skill-gap analysis, preparation roadmap, mock interview, and readiness scoring). [NEW REQUIREMENT — see §5.15, §8]

### 1.3 Problem Being Solved
1. Placement information is fragmented across WhatsApp groups, notices, email, and faculty announcements, causing students to miss opportunities, deadlines, assessments, and interviews. [SOURCE]
2. Students manually and inconsistently evaluate their own eligibility against varying company criteria. [SOURCE]
3. Students use generic resumes and generic interview preparation instead of company/job-specific preparation. [SOURCE]
4. The T&P Cell repeatedly re-communicates the same information and manually tracks eligibility and recruitment progress, with no centralized analytics. [SOURCE]

### 1.4 Target Users
- **Students** at the sponsoring institution seeking placement opportunities and preparation support. [SOURCE]
- **Training & Placement (T&P) Cell staff / administrators** who publish and manage opportunities. [SOURCE]
- Companies are **data subjects**, not direct platform users in v1 — their job requirements are entered by the T&P Cell, not by the company directly. [SOURCE — "Company Job Data" flows through the T&P/Admin module in the architecture diagram, §5.2] [DESIGN DECISION: no direct company/recruiter login in MVP; see §14]

### 1.5 Core Value Proposition
A closed loop from **verified opportunity → explainable eligibility → job-specific resume → targeted preparation → mock interview → placement-readiness score → application tracking**, all under T&P Cell governance rather than a generic/public job board. [SOURCE, §6.2]

### 1.6 Expanded Vision **[NEW REQUIREMENT]**
Placivo is no longer described only as a placement platform, but as:

> **An AI-powered campus placement intelligence and student talent ecosystem.**

Expressed as a formula:

> **OFFICIAL JOB OPPORTUNITY × COMPREHENSIVE STUDENT TALENT PROFILE × AI ANALYSIS = PERSONALIZED PLACEMENT PREPARATION**

This does not replace the original placement-focused vision in §1.2–§1.5; it extends it by making the student's talent profile a first-class, richly-structured input to every AI module rather than a thin academic/skills record. The original problem statement, motivation, and architecture (§§1–9 of the source proposal) remain fully in force.

---

## 2. User Roles

The proposal explicitly names two portals: a **Student Portal** and a **Training & Placement Cell/Admin Portal** [SOURCE, §5.1], plus an approval table listing a "T&P Cell Representative" and "HOD/Department Authority" as sign-off roles [SOURCE, §10.2]. From the module table (§5.3, row 2: "T&P Root/Admin Dashboard") the proposal implies at least a distinction between a top-level admin and operational staff. The roles below formalize this.

### 2.1 Student
- **Responsibilities:** maintain a comprehensive Talent Profile — academic history (current + prior semesters, 10th/12th/diploma, backlogs), technical skills with evidence, project portfolio, GitHub/LinkedIn/coding-platform links, open-source contributions, hackathons, certifications, resume history, and work/internship experience [NEW REQUIREMENT, §5.15] — browse the placement feed, apply through the official link, run preparation tools, take mock interviews, track application status.
- **Permissions:** read/write own profile and own generated artifacts (resumes, reports); read published jobs; read own eligibility/readiness reports; control which optional external profiles (GitHub, LinkedIn, coding platforms) are connected, and disconnect/revoke them at any time [NEW REQUIREMENT, §16]; no visibility into other students' data.
- **Accessible modules:** Student Dashboard, Student Talent Profile & Evidence Layer, Job Description Analyzer (read-only trigger), Eligibility Engine (self), ATS Resume Builder, Skill Gap Analyzer, DSA/OA Practice, CS Fundamentals MCQs, AI Mock Interview, Placement Chatbot, Notifications, Application Tracking, own Placement Analytics.
- **Restrictions:** cannot create/edit/publish jobs or companies; cannot view institutional-level analytics; cannot override eligibility decisions; cannot mark their own certifications/evidence as "Verified" (verification is a T&P Admin or trusted-source action, §5.15, §12 of source requirements).

### 2.2 T&P Admin (Training & Placement Cell Staff)
- **Responsibilities:** create/verify companies and jobs, define eligibility criteria, publish/unpublish opportunities, monitor drives, review flagged eligibility edge cases, override AI eligibility decisions where official criteria require it [SOURCE, §8.3], view institutional analytics; review and set verification status (Verified/Rejected) on student-submitted certifications and other evidence items where institutional policy requires human verification [NEW REQUIREMENT, §5.15].
- **Permissions:** full CRUD on companies/jobs owned by their institution; read (not write) student profile data required for eligibility verification and reporting; cannot access student-private artifacts (e.g., a student's saved resume drafts) beyond what is needed for verification. [ASSUMPTION — proposal does not specify T&P read access limits on student data; default to least-privilege per §8.3 "role-based access control must ensure students cannot access other students' private information," extended symmetrically as good practice]
- **Accessible modules:** T&P/Admin Dashboard, Company Management, Job Management, Eligibility override console, Placement Analytics (institutional), Notification triggers.
- **Restrictions:** cannot impersonate students; all overrides are logged (see §11 AI Safety and Governance).

### 2.3 Super Admin **[DESIGN DECISION]**
The proposal does not explicitly name this role, but §5.3 row 2 says "T&P **Root**/Admin Dashboard," implying a root-level administrative tier above ordinary T&P staff. A Super Admin is introduced for:
- onboarding/de-provisioning T&P Admin accounts,
- global platform configuration (AI provider keys, rate limits, feature flags),
- cross-cutting audit log access,
- department/HOD-level reporting.
This role maps to "HOD / Department Authority" in the approval table (§10.2) if that authority needs system access rather than just sign-off. **[OPEN QUESTION: does the HOD need a login, or is their role limited to physical/document sign-off?]**

### 2.4 Roles Explicitly Out of Scope for MVP
- **Company/Recruiter login** — the proposal's architecture (§5.2) shows "Company Job Data" as an input curated by the T&P/Admin module, not an actor with direct portal access. Direct recruiter access is listed under Future Scope item 17 [SOURCE, §9.3]. Therefore no company-facing role exists in MVP.

---

## 3. Functional Requirements

Each FR is traceable to a proposal section, restated precisely enough to be testable. Full traceability (module/API/DB/AI mapping) is in §16.

**Authentication & Access**
- FR-001: The system shall support authenticated login for Students and T&P Admins with role-based access control. [SOURCE §6.1, §8.3]
- FR-002: The system shall prevent a student from accessing another student's private data. [SOURCE §8.3]
- FR-003: The system shall support Super Admin provisioning/de-provisioning of T&P Admin accounts. [ASSUMPTION, §2.3]

**Student Dashboard**
- FR-010: The system shall provide a centralized dashboard showing verified placement opportunities to students. [SOURCE §3.3-1]
- FR-011: The system shall display, per job, an eligibility status derived from the student's profile. [SOURCE §2.1, §5.1]
- FR-012: The system shall allow students to maintain a career profile (academic, skills, projects, certifications). **Expanded and superseded in detail by the FR-200 series below** — FR-012 is retained as the umbrella requirement; FR-200–FR-213 define its full scope. [SOURCE §2.1, Talent Profile Layer §5.3; expanded per NEW REQUIREMENT]
- FR-013: The system shall show application status tracking from submission through interviews to final outcome. [SOURCE, Fig. 2 workflow]

**T&P Admin Dashboard**
- FR-020: The system shall allow T&P Admins to create, edit, and publish company job opportunities containing job description, eligibility criteria, required skills, certifications, selection rounds, deadlines, and application links. [SOURCE §2.1]
- FR-021: The system shall allow T&P Admins to verify/mark opportunities as "verified" before they appear in the student feed. [SOURCE §2.1 "verified company opportunities"]
- FR-022: The system shall allow T&P Admins to edit/version job postings and maintain a change history. [SOURCE §8.2 "maintain timestamps/version history"]
- FR-023: The system shall allow T&P Admins to monitor placement drives (aggregate application/eligibility/outcome status per job). [SOURCE §5.3 row 2]

**Job Description Analyzer**
- FR-030: The system shall extract skills, education requirements, certifications, role responsibilities, assessment requirements, and keywords from a submitted job description. [SOURCE §5.1, §5.3 row 3]

**Eligibility Engine**
- FR-040: The system shall compare structured student profile data against structured job eligibility criteria (branch, CGPA, backlogs, graduation year, required skills) and produce a per-criterion Satisfied / Not Satisfied / Partially Satisfied status. [SOURCE, Appendix A.3]
- FR-041: The system shall produce a natural-language, per-criterion explanation of the eligibility outcome (explainable AI eligibility). [SOURCE §6.2, §8.3]
- FR-042: Hard eligibility criteria (CGPA, branch, backlog count, graduation year) shall be evaluated deterministically, not by an LLM. [SOURCE §8.2 risk mitigation: "use structured rules for hard eligibility criteria, AI only for extraction/interpretation"]
- FR-043: The system shall allow a T&P Admin to override an eligibility decision, with the override reason recorded. [SOURCE §8.2, §8.3]

**ATS Resume Builder**
- FR-050: For an eligible (or student-selected) job, the system shall generate an ATS-friendly, job-specific resume by aligning the student's projects/skills/experience with the job description. [SOURCE §2.1]
- FR-051: The generated resume shall be exportable (e.g., PDF/DOCX). [ASSUMPTION — proposal implies a usable resume artifact but does not name export formats explicitly; PDF/DOCX is standard ATS practice]
- FR-052: The system shall report a requirement/keyword coverage score between the job description and the generated resume. [SOURCE §7.2 "Resume Requirement Match"]

**Skill Gap Analyzer**
- FR-060: The system shall compare required job skills against the student's declared/derived skills and identify missing or weak skills. [SOURCE §5.3 row 6]

**DSA/OA Practice & CS Fundamentals MCQs**
- FR-070: The system shall provide company/job-oriented DSA and online-assessment-style coding practice. [SOURCE §5.3 row 7]
- FR-071: The system shall provide topic-wise and adaptive CS fundamentals MCQ practice. [SOURCE §5.3 row 8]
- FR-072: The system shall generate a personalized preparation roadmap per job (topics to prioritize, derived from skill gaps). [SOURCE §2.1, §2.3]

**AI Mock Interview**
- FR-080: The system shall conduct a job-specific mock interview covering technical, behavioral, and HR-style questions. [SOURCE §2.1, Fig. 2]
- FR-081: The system shall produce structured feedback covering technical knowledge, problem solving, communication, confidence, answer relevance, and job fit. [SOURCE §2.1]
- FR-082: Mock interview scoring shall be rubric-based and calibrated against human evaluation on a sample set. [SOURCE §7.2 "Mock Interview Feedback Consistency", §8.2]

**Placement Chatbot**
- FR-090: The system shall provide an AI chatbot that answers placement-related questions using student/job context. [SOURCE §5.3 row 10]

**Notifications**
- FR-100: The system shall notify eligible/relevant students of new jobs, deadlines, assessments, and interviews. [SOURCE §5.3 row 11, Fig. 2]

**Placement Analytics**
- FR-110: The system shall provide a per-student Placement Readiness Score aggregating technical skills, DSA, CS fundamentals, resume quality, communication, and mock interview performance. [SOURCE, Appendix A.4]
- FR-111: The system shall provide institution-level analytics: applications, eligibility outcomes, skill-demand trends, and drive results, to T&P Admins. [SOURCE §5.3 row 12, §6.2]

**Talent Profile Layer**
- FR-120: The system shall allow students to maintain projects, certifications, and (optionally) external profile links (e.g., GitHub) as part of their profile, for use in resume generation and future talent-intelligence features. **Superseded/expanded by FR-200–FR-213.** [SOURCE §5.3 row 13; expanded per NEW REQUIREMENT]

**Governance / Disclosure**
- FR-130: The system shall visibly disclose which content or feedback shown to a student is AI-generated. [SOURCE §8.3]
- FR-131: The system shall obtain student consent before processing resumes, recording/transcribing interviews, or integrating optional external profiles. [SOURCE §8.3]

**Student Talent Profile & Evidence Layer [NEW REQUIREMENT — official addition]**

- FR-200: The system shall let a student record academic history across multiple semesters (not only the latest CGPA): current CGPA, per-semester SGPA/CGPA, semester-wise and subject-wise grades where provided, 10th and 12th percentage/grade, diploma details where applicable, and active/previous backlog counts. Academic history must be preserved, not overwritten, and must remain restricted from other students.
- FR-201: The system shall let a student maintain a structured technical-skills profile: skill name, category (language/framework/library/database/cloud/DevOps/AI-ML/DSA/CS-fundamentals/web/mobile/other), proficiency level, duration of experience where applicable, an optional link to supporting evidence (project, GitHub repo, coding-platform performance, certification, assessment score, internship, or open-source contribution), and a last-updated date.
- FR-202: The system shall let a student provide a GitHub profile (username/URL) and, subject to GitHub API availability/permissions/rate limits, import public repository data (languages, descriptions, stars/forks, pinned repos, contribution activity) as **evidence**, not as proof of skill. Private GitHub data must never be assumed accessible.
- FR-203: The system shall let a student provide a LinkedIn profile URL and, where official API access is not available, manually enter or import permitted LinkedIn content (headline, education, experience, skills, projects). The system must distinguish user-provided, API-imported, AI-extracted, and verified information at the field/item level.
- FR-204: The system shall support connecting one or more coding/competitive-programming platform profiles (e.g., LeetCode, CodeChef, HackerRank) through an **extensible external-platform-profile model** that is not hardcoded to a fixed set of platforms, capturing username, profile URL, rating/rank/badges, contest participation, solved-problem/difficulty distribution, language statistics, last-synchronized time, data source, and verification status.
- FR-205: The system shall let a student record open-source contributions (project/repository, organization, contribution type, PRs/issues/commits where appropriate, links, dates, role, description), distinguishing **user-declared** from **verified/externally-sourced** contributions.
- FR-206: The system shall let a student maintain a hackathon portfolio (name, organizer, date, position/rank, team, project name/description, technologies, certificate, project/GitHub/demo URLs, achievement type, verification status).
- FR-207: The system shall let a student upload certifications (name, issuer, issue date, expiry date, credential ID/URL, certificate file, associated skills) with an explicit verification state: `UNVERIFIED`, `PENDING_VERIFICATION`, `VERIFIED`, `REJECTED`, or `EXPIRED`. Uploading a file must never itself set the state to `VERIFIED`.
- FR-208: The system shall let a student upload and retain a **history** of previous resumes (PDF/DOCX) alongside AI-generated job-specific resumes, without overwriting prior versions. Each resume record shall track file, upload date, version, source (uploaded vs. generated), extracted information, target job (if job-specific), ATS analysis, and status. AI-extracted content from an uploaded resume must be presented back to the student for review/correction before being trusted elsewhere in the profile.
- FR-209: The system shall let a student record experience entries (internship, part-time, work, freelance, research, volunteering, technical leadership) with organization, role, start/end dates, description, technologies, achievements, and optional supporting evidence/document.
- FR-210: The system shall let a student maintain an expanded project portfolio: name, description, problem solved, technologies, GitHub/live-demo URLs, role, team members, start/end dates, achievements, optional hackathon association, and optional screenshots/media.
- FR-211: The system shall implement a unified **Evidence** model distinguishing a **claim** (what the student asserts), the **evidence** (what supports it — a document, an API-imported record, a platform statistic), and the **verification status** of that evidence, applied consistently across skills, certifications, open-source contributions, hackathons, and experience.
- FR-212: The system shall tag significant profile data with a **source**: `USER_ENTERED`, `DOCUMENT_EXTRACTED`, `API_IMPORTED`, `AI_EXTRACTED`, `ADMIN_VERIFIED`, or `EXTERNALLY_VERIFIED`. AI extraction and API import are explicitly **not** verification.
- FR-213: The system shall compute an explainable, configurable **Profile Completeness** score (e.g., "Profile Completion: 82%") based on defined categories (academic, skills, projects, GitHub, LinkedIn, coding platforms, certifications, experience, hackathons, open source, resume), using a documented scoring formula rather than an arbitrary/opaque number.

---

## 4. Non-Functional Requirements

| Category | Requirement | Source |
|---|---|---|
| Performance | Standard dashboard/API operations shall respond in ≤ 5 seconds. | [SOURCE §7.2] |
| Reliability | Notification delivery shall succeed for ≥ 95% of generated notifications. | [SOURCE §7.2] |
| Accuracy | Eligibility decisions shall achieve ≥ 90% accuracy/precision/recall/F1 against a T&P-verified ground truth set. | [SOURCE §7.2] |
| Security | Role-based access control must prevent students from accessing other students' data. | [SOURCE §8.3] |
| Privacy | Minimal data collection; explicit consent for resume/interview processing; secure storage with retention/deletion policy. | [SOURCE §8.3] |
| Fairness | AI must avoid sensitive personal attributes in eligibility/ranking unless legally/institutionally justified; outputs must be auditable for bias. | [SOURCE §8.3] |
| Explainability | Eligibility and interview-feedback outputs must be explainable, not opaque scores. | [SOURCE §6.2, §8.3] |
| Scalability | The system should support the full student body of the institution concurrently during peak drive periods (e.g., placement season). | [ASSUMPTION — no explicit concurrency target given] |
| Maintainability | Job data must support versioning; T&P Admins must be able to edit/correct published data. | [SOURCE §8.2] |
| Cost control | LLM/API usage must be rate-limited and cached where possible to bound cost. | [SOURCE §8.2] |
| Availability | [OPEN QUESTION — no uptime/SLA target specified in the proposal; propose 99% during active placement seasons as an assumption pending confirmation] | [ASSUMPTION] |
| Observability | AI decisions (eligibility, interview scoring, resume generation) must be logged with model/prompt version for audit. | [SOURCE §8.3 disclosure + inferred from "explainable" requirement] |
| Accessibility | [OPEN QUESTION — not addressed in proposal; recommend WCAG 2.1 AA as a reasonable baseline for a student-facing academic platform] | [ASSUMPTION] |
| Extensibility | The external-platform-profile model (GitHub/LinkedIn/coding platforms) must allow a new platform to be added without a schema/architecture redesign — a single generic `ExternalPlatformProfile` shape, not one table per platform. | [NEW REQUIREMENT] |
| Data integrity (source tracking) | Every profile item sourced from a document, API, or AI extraction must retain its `source` and `verificationStatus` so downstream consumers (eligibility, resume builder, readiness score) never silently treat an unverified claim as verified fact. | [NEW REQUIREMENT] |
| Sync freshness | Externally-imported profile data (GitHub, coding platforms) must carry a `lastSyncedAt` timestamp and must not be presented as current beyond a defined staleness threshold without indicating it may be out of date. | [NEW REQUIREMENT] |
| Consent & revocability | A student must be able to disconnect any optional external integration at any time; disconnection stops future synchronization and is honored per the retention policy (§10, §17). | [NEW REQUIREMENT] |

---

## 5. Complete Module Breakdown

For each module: purpose, users, inputs, processing, outputs, dependencies, APIs, DB entities, AI requirements, security requirements, edge cases (edge cases are cross-referenced to the consolidated list in §13 rather than fully repeated per module, to avoid duplication — module-specific edge cases are called out where unique).

### 5.1 Student Dashboard
- **Purpose:** single home for a student's placement journey. [SOURCE §5.3-1]
- **Users:** Student.
- **Inputs:** student profile data, published jobs, eligibility results, notifications, analytics.
- **Processing:** aggregates data from Jobs, Eligibility, Applications, Notifications, Analytics services.
- **Outputs:** feed of jobs with eligibility badges, application status list, readiness snapshot.
- **Dependencies:** Auth, Job Management, Eligibility Engine, Notification Service, Placement Analytics.
- **APIs:** `/students/me`, `/jobs`, `/eligibility/{jobId}`, `/applications`, `/notifications`.
- **DB entities:** Student, Job, Application, EligibilityResult, Notification.
- **AI requirements:** none directly (consumes AI outputs from other modules).
- **Security:** student can only fetch records scoped to their own `studentId`.

### 5.2 T&P/Admin Dashboard
- **Purpose:** operational console for the T&P Cell. [SOURCE §5.3-2]
- **Users:** T&P Admin, Super Admin.
- **Inputs:** company data, job data, eligibility criteria, drive status.
- **Processing:** CRUD + verification workflow + aggregate drive metrics.
- **Outputs:** company/job records, published feed entries, drive dashboards.
- **Dependencies:** Auth/RBAC, Company Management, Job Management, Notification Service, Placement Analytics.
- **APIs:** `/admin/companies`, `/admin/jobs`, `/admin/jobs/{id}/publish`, `/admin/analytics`.
- **DB entities:** Company, Job, JobVersion, User(Admin).
- **AI requirements:** none directly; triggers Job Description Analyzer on job creation.
- **Security:** T&P-Admin-only route guard; audit log on every create/edit/publish/override.

### 5.3 Company Management
- **Purpose:** maintain the registry of companies participating in placement drives. [SOURCE — implied by "Company and Job Posting Module" in Deliverables §7.3]
- **Users:** T&P Admin.
- **Inputs:** company name, description, HR contact (optional), industry sector.
- **Processing:** CRUD; soft-delete only (companies referenced by historical jobs must not hard-delete). See edge case "deleted company," §13.
- **Outputs:** Company records available for Job creation.
- **DB entities:** Company.
- **Security:** T&P-Admin-only.

### 5.4 Job Management
- **Purpose:** manage the lifecycle of a job posting: draft → verified → published → closed/expired. [SOURCE §2.1, §8.2]
- **Users:** T&P Admin.
- **Inputs:** job role, JD text, eligibility criteria (branch, CGPA, backlog, graduation year), required skills, certifications, selection process, deadline, official application link.
- **Processing:** validation, versioning (each edit creates a JobVersion), status transitions, triggers Job Description Analyzer on save.
- **Outputs:** published Job records visible to eligible students.
- **DB entities:** Job, JobVersion, JobRequirement (extracted skills/keywords).
- **AI requirements:** triggers §5.5.
- **Edge cases (module-specific):** expired job still receiving applications; admin editing a job after students have already applied (must not silently invalidate prior eligibility results — see §13).

### 5.5 Job Description Analyzer
- **Purpose:** turn unstructured JD text into structured requirements. [SOURCE §5.3-3]
- **Users:** system-triggered (on job create/update by T&P Admin).
- **Inputs:** raw JD text.
- **Processing:** NLP/LLM extraction with **structured output enforcement** (e.g., JSON schema) — see §7.
- **Outputs:** structured requirement set: skills[], certifications[], education, responsibilities[], assessmentType[], keywords[].
- **Dependencies:** AI service (LLM/NLP).
- **DB entities:** JobRequirement (linked to JobVersion).
- **AI requirements:** LLM with structured-output constraint; must degrade gracefully (see edge case "malformed AI response," §13).
- **Security:** JD text may contain company-confidential info; access restricted to platform-internal processing, not exposed to third parties beyond the configured AI provider (see §10 API security / data-sharing considerations).

### 5.6 AI Eligibility Engine
- **Purpose:** deterministic + explainable comparison of a student's profile to a job's criteria. [SOURCE §5.3-4, Appendix A.3]
- **Users:** system-triggered per student per job; viewable by Student and T&P Admin.
- **Inputs:** StudentProfile core fields (branch, CGPA, backlog count, graduation year) plus, from the Student Talent Profile & Evidence Layer (§5.15), Skill records, Certification records, and Experience records where a job specifies certification or experience requirements; JobRequirement.
- **Processing:** **rule engine** evaluates hard criteria deterministically; **NLP/LLM** only used to interpret soft/free-text skill matches (e.g., "Python" profile skill vs. "scripting language proficiency" JD phrasing) and to generate the natural-language explanation. [SOURCE §8.2 mitigation] Only `VERIFIED` certifications/experience may satisfy a job's *mandatory* certification/experience criterion; `UNVERIFIED`/`PENDING_VERIFICATION` items may inform a "partially satisfied" outcome but must not silently count as satisfied. [NEW REQUIREMENT — evidence/verification model, §5.15]
- **Outputs:** EligibilityResult: per-criterion status (Satisfied/Not Satisfied/Partially Satisfied), overall eligibility boolean, explanation text, confidence indicator for any AI-assisted (soft) criteria.
- **Dependencies:** Job Management, Student Profile.
- **DB entities:** EligibilityResult, EligibilityOverride.
- **AI requirements:** see §7 for the rules/AI split; explanation generation must cite the specific criteria used.
- **Security:** T&P override actions logged with admin identity, timestamp, and reason (§11).

### 5.7 ATS Resume Builder
- **Purpose:** produce a job-specific, ATS-optimized resume. [SOURCE §5.3-5]
- **Users:** Student (self-triggered, typically after a positive/partial eligibility result).
- **Inputs:** the full Student Talent Profile (§5.15) — projects, skills with evidence, experience, education/academic history, certifications, hackathons, and open-source contributions — plus JobRequirement, and base resume data or uploaded existing resume.
- **Processing:** resume parsing (if an existing resume is uploaded) → relevance selection/ranking of projects, skills, certifications, achievements, experience, open-source work, and hackathons against JD keywords (drawing preferentially on higher-confidence/verified evidence) → LLM-assisted rewriting/formatting → keyword coverage scoring.
- **Outputs:** generated resume (structured content + exportable file), coverage score.
- **Dependencies:** Job Description Analyzer output, Resume Processing service, Student Talent Profile & Evidence Layer (§5.15).
- **DB entities:** ResumeVersion (see §8 — unifies uploaded-history and AI-generated resumes).
- **AI requirements:** LLM for phrasing/alignment; deterministic scoring for keyword coverage (not purely AI-judged) to keep the §7.2 metric measurable and reproducible.
- **Security:** uploaded resumes may contain PII; virus/malware scan on upload; strict file-type and size validation (see §10).
- **Edge cases (module-specific):** corrupted PDF, unsupported file type, resume parsing failure, JD with contradictory requirements (see §13).

### 5.8 Skill Gap Analyzer
- **Purpose:** identify missing/weak skills relative to a specific job. [SOURCE §5.3-6]
- **Inputs:** the student's Skill records together with their linked Evidence (projects, GitHub activity, coding-platform statistics, certifications, assessment scores, internships, open-source contributions — §5.15), JobRequirement.skills.
- **Processing:** semantic similarity (embeddings) + rule-based scoring to classify each required skill as Present / Weak / Missing, weighting evidence-backed skills over bare self-declared skills without treating evidence as infallible proof (per §11 governance: external activity is a signal, not proof of skill).
- **Outputs:** SkillGapReport feeding the preparation roadmap and Placement Readiness Score.
- **AI requirements:** embeddings/semantic similarity (see §7).
- **DB entities:** SkillGapReport.

### 5.9 DSA/OA Practice
- **Purpose:** company-oriented coding/aptitude practice. [SOURCE §5.3-7]
- **Inputs:** SkillGapReport (topic weighting), question bank.
- **Processing:** question selection, code execution/evaluation (for coding questions), performance analytics.
- **Outputs:** PracticeSession results feeding Placement Readiness Score.
- **DB entities:** Question, PracticeSession, PracticeAttempt.
- **AI requirements:** none required for MVP (deterministic evaluation against test cases); AI may assist with question tagging/difficulty classification. [ASSUMPTION]
- **Security:** code execution must be sandboxed if code-execution-based judging is implemented (see §10, §13 edge cases).

### 5.10 CS Fundamentals MCQs
- **Purpose:** topic-wise/adaptive MCQ practice. [SOURCE §5.3-8]
- **Processing:** adaptive scoring (difficulty adjusts to performance).
- **DB entities:** MCQQuestion, MCQAttempt.
- **AI requirements:** none required for correctness evaluation (deterministic); AI may assist with content generation/curation. [ASSUMPTION]

### 5.11 AI Mock Interview
- **Purpose:** job-specific interview simulation with structured feedback. [SOURCE §5.3-9]
- **Inputs:** JobRequirement, the target ResumeVersion, and relevant Student Talent Profile content (projects, skills, experience — §5.15).
- **Processing:** LLM-driven question generation using a fixed rubric per job role/type (technical/HR/behavioral); optional speech-to-text if voice input is supported; rubric-based scoring.
- **Outputs:** InterviewSession transcript, per-dimension scores (technical, problem solving, communication, confidence, relevance, job fit), narrative feedback.
- **AI requirements:** LLM with structured rubric prompting; must disclose AI-generated nature; requires consent (FR-131) before recording/transcribing.
- **Security:** interview transcripts are sensitive — encrypted at rest, retention policy applied, access limited to the student and (only if the student consents / T&P policy requires) T&P Admin for audit.
- **Edge cases (module-specific):** interview interruption/disconnect mid-session, insufficient response data for scoring (see §13).

### 5.12 Placement Chatbot
- **Purpose:** contextual placement support (FAQ, process questions, job-specific queries). [SOURCE §5.3-10]
- **Processing:** LLM + RAG over a knowledge base (platform FAQs, current job postings, general placement-process content).
- **AI requirements:** RAG architecture recommended so responses are grounded in actual platform data rather than hallucinated (see §7). Must not answer as if it were making official eligibility/selection decisions — routes such questions to the deterministic Eligibility Engine or to T&P Cell.
- **DB entities:** ChatSession, ChatMessage, KnowledgeBaseDocument.
- **Security:** chatbot must not leak one student's data to another; scoped to the authenticated user's own context.

### 5.13 Notification Service
- **Purpose:** alert students to new/relevant jobs, deadlines, assessments, interviews. [SOURCE §5.3-11]
- **Processing:** backend scheduler; triggers on job publish (matched to eligible/relevant students), deadline proximity, status changes.
- **Outputs:** in-app + email (and optionally push) notifications.
- **DB entities:** Notification, NotificationPreference.
- **Edge cases (module-specific):** notification delivery failure, duplicate notification suppression.

### 5.14 Placement Analytics
- **Purpose:** student-level readiness reporting + institutional recruitment insights. [SOURCE §5.3-12, Appendix A.4]
- **Processing:** aggregation across Applications, EligibilityResults, PracticeSessions, InterviewSessions, ResumeVersions, and relevant Student Talent Profile signals (academic trend, verified-evidence coverage) to compute the Placement Readiness Index; aggregation across all students/jobs for institutional dashboards (skill-demand trends, application funnels, per-company outcomes).
- **DB entities:** ReadinessScore (materialized/cached), AnalyticsSnapshot.
- **AI requirements:** none required beyond aggregation logic; weighting of the Readiness Index components should be transparent/deterministic (a documented formula), not an opaque model, per the explainability NFR. Profile signals must be included in a way that avoids unfair or unsupported conclusions — e.g., a student with no GitHub account must not be penalized as if that were evidence of weak skill; absence of evidence is treated as "unknown," not "negative." [NEW REQUIREMENT]

### 5.15 Student Talent Profile & Evidence Layer **[NEW REQUIREMENT — central module]**
- **Purpose:** the unified digital career record for every student, and the central data hub the rest of the platform reads from. It replaces and substantially expands the original "Talent Profile Layer" (formerly §5.3 row 13). Conceptually it connects:

  `Student → Academic History → Skills → Projects → GitHub → LinkedIn → Coding Platforms → Certifications → Hackathons → Open Source → Experience → Resumes → Assessments → Interview Performance → Placement Readiness`

- **Users:** Student (owns/edits all content); T&P Admin (read access for eligibility verification and evidence/certification verification only, per §2.2's least-privilege default); system (every other AI module reads from this layer).
- **Inputs:** direct student entry; uploaded documents (resumes, certificates); optional external API imports (GitHub public API; LinkedIn only where officially accessible — see §15.7; coding-platform data where a usable API/adapter exists).
- **Processing:**
  - **Academic History sub-component:** stores per-semester CGPA/SGPA, subject-wise grades where provided, 10th/12th/diploma records, and backlog history (current + prior), rather than a single latest-CGPA field.
  - **Skills sub-component:** structured Skill records (category, proficiency, duration) each optionally linked to one or more Evidence records.
  - **Project Portfolio sub-component:** expanded Project records (problem solved, team, dates, media, optional hackathon linkage).
  - **External Platform Integrations sub-component:** a single extensible `ExternalPlatformProfile` model (platform, username, profileUrl, statistics, achievements, lastSyncedAt, verificationStatus, source) that currently covers GitHub, LinkedIn, LeetCode, CodeChef, and HackerRank, and can accept new platforms without a schema change. GitHub supports read-only public-API import; LinkedIn and coding platforms fall back to manual/import entry where no suitable official API exists (§15.7).
  - **Open Source, Hackathons, Certifications, Experience sub-components:** as defined in FR-205–FR-209, each carrying `source` and `verificationStatus`.
  - **Resume History sub-component:** all uploaded and AI-generated resumes retained as versions (never overwritten), with AI-extracted content routed back to the student for confirmation before being trusted as profile fact (FR-208).
  - **Evidence & Verification sub-component:** the unified claim/evidence/verificationStatus model (FR-211, FR-212) applied across all of the above.
  - **Profile Completeness scoring:** a deterministic, documented, configurable formula over the categories in FR-213 — not an AI judgment call.
- **Outputs:** the consolidated StudentProfile consumed by Eligibility Engine (§5.6), ATS Resume Builder (§5.7), Skill Gap Analyzer (§5.8), AI Mock Interview (§5.11), and Placement Analytics (§5.14); a per-student Profile Completeness score; T&P-facing evidence-verification queue.
- **Dependencies:** optional third-party APIs (GitHub REST API; LinkedIn only if/when institutional API access exists; coding-platform APIs/adapters where available).
- **DB entities:** SemesterRecord, PriorEducationRecord, BacklogRecord, Skill, Project, ExternalPlatformProfile, OpenSourceContribution, Hackathon, Certification, ResumeVersion, Experience, Evidence, ProfileCompletenessScore (full definitions in §8).
- **AI requirements:** AI is used only for (a) extracting structured data from uploaded resumes/certificates for the student to confirm, and (b) optional light NLP parsing of free-text LinkedIn/manual entries. AI extraction and API import are **never** auto-marked `VERIFIED` (§7, §11). Profile Completeness scoring and evidence classification are deterministic, not LLM-judged.
- **Security:** see §10 — this module holds the largest concentration of sensitive student data on the platform (academic records, resumes, certificates, external-account links); strict role-based access, encryption at rest for documents/transcripts, and student-controlled connect/disconnect of every optional integration.
- **Edge cases:** see the expanded edge-case list in §13 (external-integration failures, verification-state conflicts, duplicate/conflicting records).

### 5.16 Advanced Verification Layer **[FUTURE SCOPE — not MVP]**
- **Purpose:** future module for **automated** achievement/project authenticity checks via document analysis and similarity detection (e.g., forensic certificate authenticity, plagiarism-style project-originality checks). [SOURCE §5.3-14, Future Scope item 20]
- **Relationship to §5.15 (MVP):** MVP already includes *manual, human-in-the-loop* verification — a T&P Admin (or a defined trusted-source rule) reviewing an uploaded certificate or external-platform claim and setting its `verificationStatus` to `VERIFIED`/`REJECTED`. What remains explicitly future-scope is **automating** that judgment (e.g., algorithmically detecting a forged certificate). This distinction avoids scope creep: evidence/verification *states* are MVP; verification *automation* is not.
- Explicitly excluded from MVP; see §14.

---

## 6. End-to-End User Workflows

### 6.1 Student Talent Profile Build-Out Workflow **[NEW REQUIREMENT]**

This workflow precedes and feeds §6.2 below — a student's profile is not a one-time signup field set, but an ongoing record that other workflows depend on.

1. Student signs up and completes the base profile (personal + academic core fields required for eligibility: branch, CGPA, backlogs, graduation year).
2. Student optionally adds academic history detail (prior semesters, 10th/12th, diploma), technical skills, and project portfolio entries.
3. Student optionally connects external platforms (GitHub, LinkedIn, coding platforms) or enters them manually where no API integration exists; each connection is opt-in and independently revocable.
4. Student optionally uploads certifications, previous resumes, and adds hackathon/open-source/experience entries.
5. System computes/refreshes the **Profile Completeness** score after each meaningful change and highlights the highest-impact missing categories.
6. Uploaded/imported items enter the evidence pipeline with `verificationStatus = UNVERIFIED` (or `PENDING_VERIFICATION` if routed for T&P review); AI-extracted content (e.g., from an uploaded resume) is shown to the student for confirmation before being persisted as profile fact.
7. T&P Admin (where institutional policy requires it) reviews pending certifications/evidence and sets `VERIFIED`/`REJECTED`.
8. The resulting profile — with its evidence and verification states intact — becomes the input to every downstream AI module (§6.2 below, step 4 onward).

### 6.2 Primary Student Placement Workflow (from proposal Appendix A.1 / Figure 2) [SOURCE]

1. **T&P Cell publishes job** — T&P Admin creates a company/job opportunity and publishes a verified listing.
2. **Job Description Analysis** — AI extracts skills, requirements, and selection rounds from the JD.
3. **Student receives notification** — in-app/email alert of a new opening.
4. **Student eligibility check** — system compares the student's Talent Profile (academic core fields, plus verified skills/certifications/experience where the job requires them, §6.1) against company eligibility criteria.
5. **Decision: is student eligible?**
   - **If NO:** system shows the reason(s) and suggests improvements (e.g., "CGPA below threshold," "missing certification"). Student may still view the job in a "not currently eligible" state.
   - **If YES (fully or partially):** personalized preparation unlocks.
6. **AI Skill Gap Analysis** — compares student skills to job requirements; flags missing/weak skills.
7. **Personalized Placement Preparation** — roadmap covering DSA, OA, CS fundamentals, and communication, weighted by the skill gap.
8. **AI ATS Resume Builder** — generates a job-specific, optimized resume by selecting relevant projects, skills, certifications, achievements, experience, open-source work, and hackathons from the Talent Profile.
9. **AI Mock Interview** — job-specific technical/HR/behavioral simulation.
10. **AI Interview Evaluation** — scores technical knowledge, communication, confidence, problem solving.
11. **Placement Readiness Score** — overall score computed from all preparation signals.
12. **Student applies** — through the official company/T&P application link (application itself happens off-platform at the company's official channel; the platform records that the student applied). [SOURCE — "official company or T&P application link"] **[ASSUMPTION: the platform does not perform the actual candidate submission to the company; it tracks status the student self-reports or that T&P records]**
13. **Application Tracking** — status tracked from submission through interviews to final outcome.
14. **Final Outcome** — if selected, placement details are recorded; if not, performance is analyzed and future opportunities are recommended.

### 6.3 T&P Admin Workflow **[ASSUMPTION — synthesized from §5.1, §5.3, and Fig. 2, since the proposal does not draw a separate admin-side flow diagram]**

1. T&P Admin logs in → creates/selects a Company.
2. Creates a Job under that company: enters JD text, eligibility criteria, skills, certifications, selection process, deadline, official link.
3. System runs the Job Description Analyzer; T&P Admin reviews/edits the extracted structured requirements before publishing (human-in-the-loop, per §8.3 "T&P should retain authority to correct... AI-generated eligibility").
4. T&P Admin marks the job **Verified** and **Publishes** it.
5. Notification Service identifies and notifies matching/likely-relevant students.
6. As students interact, T&P Admin monitors drive dashboard: application counts, eligibility distribution, readiness distribution.
7. T&P Admin may **edit** a published job (e.g., deadline extension) — creates a new JobVersion; existing eligibility results are flagged as "may be outdated" rather than silently changed (see §13 edge case).
8. T&P Admin may **override** an individual student's AI eligibility decision, with a mandatory reason field, logged to the audit trail.
9. Post-drive: T&P Admin records final outcomes (selected/not selected) for institutional analytics.

### 6.4 Alternative / Failure Paths

- **Student profile incomplete at eligibility-check time:** system returns a partial eligibility result explicitly listing which fields are missing, rather than a false "not eligible." (See §13.)
- **AI service unavailable/times out during JD analysis, resume generation, or interview:** system falls back to a queued/retry state and surfaces a clear "AI processing delayed" status rather than blocking the whole workflow or silently failing. (See §13.)
- **Job expires before a student completes preparation:** job is marked Closed; in-progress preparation artifacts (resume, readiness score) remain accessible to the student but the job no longer accepts new applications.
- **Duplicate application attempt:** system detects an existing Application record for the (student, job) pair and blocks/warns rather than creating a duplicate.
- **Unauthorized cross-student data access attempt:** request rejected at the authorization layer; logged as a security event.
- **External integration failure (GitHub/LinkedIn/coding platform):** synchronization failure is surfaced to the student without blocking the rest of profile use; last-known-good data (with its `lastSyncedAt`) is retained rather than cleared. (See §13.)

---

## 7. AI Architecture Requirements

The proposal is explicit that AI must **assist**, not **replace**, deterministic decision-making, especially for eligibility (§8.2, §8.3). This section defines the rules/AI boundary per capability.

| Capability | Deterministic Rules | NLP | LLM | Embeddings / Semantic Similarity | RAG | Structured Output Enforcement |
|---|---|---|---|---|---|---|
| Hard eligibility (CGPA, branch, backlog, graduation year) | **Yes — sole source of truth** | — | — | — | — | — |
| Soft eligibility (free-text skill/experience matching) | Threshold rules on top of similarity score | Yes (parsing) | Yes (interpretation of ambiguous JD phrasing) | Yes (skill phrase matching) | — | Yes — output must be a fixed schema (criterion → status → reason) |
| Eligibility explanation text | Template driven by rule outcomes | — | Yes (natural-language phrasing of the deterministic result — LLM explains, does not decide) | — | — | Yes |
| Job Description Analyzer | Field validation | Yes | Yes (extraction) | — | — | **Yes — mandatory.** Extraction output must conform to a JSON schema (skills[], certifications[], education, responsibilities[], assessmentType[], keywords[]) |
| ATS Resume Builder | Keyword coverage scoring (deterministic, reproducible) | Yes | Yes (content rewriting/formatting) | Yes (matching student experience phrasing to JD phrasing) | — | Yes — resume content sections |
| Skill Gap Analyzer | Present/Weak/Missing thresholds | — | — | **Yes — primary technique** | — | Yes |
| DSA/OA/MCQ evaluation | **Yes — sole source of truth** (test-case pass/fail, correct-option matching) | — | Optional (question tagging/generation only) | — | — | N/A for scoring |
| AI Mock Interview — question generation | Rubric selection by job role | — | Yes | — | Optional (ground questions in JD) | Yes — question object schema |
| AI Mock Interview — scoring | Rubric weighting (deterministic aggregation of sub-scores) | — | Yes (produces sub-scores per rubric dimension from transcript) | — | — | Yes — score object must match rubric schema |
| Placement Chatbot | Routing rules (e.g., "eligibility questions" routed to Eligibility Engine, not free-answered) | — | Yes | Yes (retrieval) | **Yes — primary technique**, grounded in FAQs + current job data | Yes for any action-triggering responses |
| Placement Readiness Index | **Yes — sole source of truth** (documented weighted formula over sub-scores) | — | — | — | — | N/A |
| Resume/certificate data extraction (Talent Profile intake) **[NEW REQUIREMENT]** | Field validation post-extraction | Yes | Yes (extraction from uploaded PDF/DOCX) | — | — | **Yes — mandatory.** Extracted skills/projects/education/experience/certifications must conform to a schema and are shown to the student for confirmation before being persisted as profile fact (never auto-trusted) |
| External-platform data import (GitHub/LinkedIn/coding platforms) **[NEW REQUIREMENT]** | Rate-limit/backoff rules, staleness thresholds | Optional (light parsing of free-text bios/about sections) | Not required for structured API data | — | — | Yes — normalized into the generic `ExternalPlatformProfile` schema (§8); persisted with `source = API_IMPORTED` and `verificationStatus` left at its default (never auto-`VERIFIED`) |
| Profile Completeness scoring **[NEW REQUIREMENT]** | **Yes — sole source of truth** (documented, configurable formula over defined categories) | — | — | — | — | N/A |
| Evidence classification (claim vs. verified) **[NEW REQUIREMENT]** | **Yes — sole source of truth** (verificationStatus is set by rule/admin action, never inferred by an LLM) | — | — | — | — | N/A |

**Binding architectural rule (from §8.2 risk mitigation, elevated to a hard constraint):**
> Eligibility must never be a purely LLM-based decision. Hard criteria (CGPA, branch, backlog, graduation year) are evaluated by deterministic rules against structured student-profile fields. The LLM's role is limited to (a) extracting structured requirements from unstructured JD text, (b) interpreting soft/free-text skill matches under a similarity threshold, and (c) phrasing the human-readable explanation of a rule-derived outcome. The LLM must never be asked to output "eligible/not eligible" directly for hard criteria.

**Structured output enforcement:** every AI call whose output feeds a downstream automated decision (eligibility criterion status, resume section content, interview sub-scores, JD requirement extraction) must be constrained to a defined JSON schema (e.g., via function-calling / tool-use / schema-validated LLM output) and validated server-side before being persisted. A response that fails schema validation is treated as an AI failure (see §13 edge case "malformed AI response") — not silently accepted.

**Talent Profile governance rule [NEW REQUIREMENT]:** external activity (GitHub commit history, coding-platform ratings, LinkedIn content) is treated as a **signal**, never as proof of skill or automatic verification. Neither the AI layer nor the import pipeline may set `verificationStatus = VERIFIED` on its own; verification is either an explicit T&P Admin action or a narrowly-defined trusted-source rule (e.g., "a certification issued through the college's own LMS is auto-verified because the LMS is an internally-trusted source" — a specific rule, not a general default). This directly implements the source requirements' distinction between `AI_EXTRACTED`/`API_IMPORTED` and `VERIFIED`/`EXTERNALLY_VERIFIED` (§13 below, §11).

---

## 8. Data Model Requirements

This section identifies required entities and their purpose/relationships/lifecycle. **No schema/DDL is produced here** — that belongs to the repository-architecture phase.

| Entity | Purpose | Key Relationships | Ownership | Lifecycle | Sensitive? | Indexing Notes |
|---|---|---|---|---|---|---|
| User | Base identity/auth record (email, password hash, role) | 1:1 with Student or Admin profile | Platform | Created at signup; soft-deleted on offboarding | Yes (credentials) | Unique index on email |
| Student | Core identity + current academic snapshot (branch, current CGPA, graduation year) used for fast eligibility filtering | belongs to User; has many Applications, ResumeVersions, EligibilityResults, PracticeSessions, InterviewSessions, and the full Talent Profile entity set below | Self (student) | Created at signup; updated continuously | Yes (academic + personal data) | Index on branch, CGPA, graduationYear for eligibility queries |
| **— Student Talent Profile & Evidence Layer entities [NEW REQUIREMENT, §5.15] —** | | | | | | |
| SemesterRecord | One row per semester: SGPA/CGPA, subject-wise grades where provided, active backlog count that term | belongs to Student | Self | Appended each semester; historical rows immutable | Medium (academic record) | Index (studentId, semester) |
| PriorEducationRecord | 10th / 12th / diploma details | belongs to Student | Self | Created/updated by student | Medium | — |
| BacklogRecord | Individual backlog entries (subject, semester, cleared date if applicable) | belongs to Student | Self | Created on backlog; updated on clearance | Medium | — |
| Skill | Structured skill claim: name, category, proficiency, duration | belongs to Student; may reference one or more Evidence rows | Self | Created/updated by student; `lastUpdated` tracked | Low | Index (studentId, category) |
| Project | Expanded project portfolio entry (problem solved, technologies, team, dates, media, optional Hackathon link) | belongs to Student; optionally references Hackathon | Self | Created/updated by student | Low-Medium | — |
| ExternalPlatformProfile | Generic, extensible external-account record (GitHub/LinkedIn/LeetCode/CodeChef/HackerRank/future platforms): platform, username, profileUrl, statistics (JSONB), achievements (JSONB), lastSyncedAt, verificationStatus, source | belongs to Student | Self (connects/disconnects); System (syncs where API available) | Created on connect; refreshed on sync; deleted/disabled on disconnect per retention policy | Medium (may reveal external identity/activity) | Index (studentId, platform) |
| OpenSourceContribution | Project/org, contribution type, PRs/issues/commits, links, dates, role, description | belongs to Student; optionally evidenced by ExternalPlatformProfile (GitHub) | Self (declared) / System (evidenced) | Created/updated by student or import | Low-Medium | — |
| Hackathon | Name, organizer, date, position, team, project details, certificate, links, verificationStatus | belongs to Student; optionally referenced by Project | Self | Created/updated by student | Low-Medium | — |
| Certification | Name, issuer, issue/expiry date, credential ID/URL, file reference, associated skills, verificationStatus (`UNVERIFIED`/`PENDING_VERIFICATION`/`VERIFIED`/`REJECTED`/`EXPIRED`) | belongs to Student; may be referenced by Evidence rows | Self (upload) / T&P Admin (verify) | Created on upload; status transitions on verification/expiry | **High** (uploaded document) | Index (studentId, verificationStatus) |
| Experience | Internship/work/freelance/research/volunteering/leadership entry | belongs to Student | Self | Created/updated by student | Medium | — |
| Evidence | Unifies **claim → evidence → verificationStatus**: links a Skill/Certification/OpenSourceContribution/Hackathon/Experience claim to its supporting source (document, ExternalPlatformProfile record, assessment score, etc.) | references the claiming entity + a source entity/document | System (created alongside a claim) / T&P Admin (sets verification) | Created with the claim; verification status updated over time | Medium | Index (claimType, claimId) |
| ProfileCompletenessScore | Cached overall % + per-category breakdown, formula version, computed timestamp | belongs to Student | System | Recomputed on profile change | Low | — |
| Admin | T&P Admin / Super Admin identity extension | belongs to User | Platform / Super Admin | Created by Super Admin; deactivated on offboarding | Yes (staff PII) | — |
| Company | Registry of recruiting companies | has many Jobs | T&P Admin | Created by T&P Admin; soft-delete only (referenced historically) | Low | Unique index on name |
| Job | A placement opportunity | belongs to Company; has many JobVersions, JobRequirements, Applications | T&P Admin | Draft → Verified → Published → Closed/Expired | Low (public once published) | Index on status, deadline, branch eligibility |
| JobVersion | Immutable snapshot of a Job at edit time | belongs to Job | System | Created on every edit | Low | — |
| JobRequirement | Structured AI-extracted requirements for a JobVersion | belongs to JobVersion | System (AI-generated) | Regenerated on JD change; admin-editable | Low | — |
| Application | Record of a student applying to a job | belongs to Student, Job | Student (student-initiated) + T&P (outcome updates) | Created on apply; updated through outcome | Medium | Unique (studentId, jobId) to prevent duplicates |
| EligibilityResult | Computed eligibility for (student, job) | belongs to Student, Job | System (rule engine) | Recomputed when Student profile or JobVersion changes | Medium | Composite index (studentId, jobId) |
| EligibilityOverride | T&P override of an EligibilityResult | belongs to EligibilityResult; performed by Admin | T&P Admin | Created on override; immutable audit record | Medium | — |
| ResumeVersion | Unified resume history: both student-uploaded resumes and AI-generated job-specific resumes, distinguished by a `source` field (`UPLOADED`/`GENERATED`); never overwritten, always versioned [NEW REQUIREMENT — consolidates prior "previous resume" and "job-specific resume" concepts, §5.7, FR-208] | belongs to Student; references JobRequirement (nullable — null for a general uploaded resume not tied to a specific job) | Student | Created per upload or per generation; prior versions retained | High (PII, uploaded files) | Index (studentId, source, createdAt) |
| SkillGapReport | Missing/weak skill analysis for (student, job) | belongs to Student, Job | System | Recomputed alongside EligibilityResult | Low | — |
| Question (DSA/OA) / MCQQuestion | Practice content bank | referenced by PracticeSession/MCQAttempt | Platform (content) | Curated/maintained by Admin or content pipeline | Low | Index on topic, difficulty |
| PracticeSession / PracticeAttempt / MCQAttempt | Student practice activity | belongs to Student | Student | Created per attempt | Low-Medium (performance data) | — |
| InterviewSession | Mock interview record: transcript, sub-scores, feedback | belongs to Student; references JobRequirement | Student (with T&P audit visibility per policy) | Created per interview; retained per policy (§10) | **High** (transcript, potentially voice data) | — |
| ChatSession / ChatMessage | Chatbot conversation history | belongs to Student | Student | Created per session; retained per policy | Medium | — |
| KnowledgeBaseDocument | RAG source content for chatbot | Platform-curated | T&P Admin / Super Admin | Updated as FAQs/policies change | Low | — |
| Notification / NotificationPreference | Alerts sent to students | belongs to Student | System | Created on trigger event | Low | Index on studentId, read/unread |
| ReadinessScore | Cached Placement Readiness Index per (student, job or overall) | belongs to Student | System | Recomputed on relevant sub-score change | Low | — |
| AnalyticsSnapshot | Periodic aggregate for institutional dashboards | Platform-wide | System | Generated on schedule | Low (aggregate, not per-student PII) | — |
| AuditLog | Record of sensitive actions (overrides, admin edits, data access to another student's record attempt) | references User (actor) | System | Append-only | Medium | Index on actorId, timestamp, action |
| AIInteractionLog | Record of AI calls: prompt version, model, input hash, output, latency, success/failure | references originating entity (Job, EligibilityResult, ResumeVersion, InterviewSession, ChatMessage) | System | Append-only, retained for audit/debug | Medium (may contain PII in prompts — must be access-controlled) | — |

**Cross-cutting field pattern [NEW REQUIREMENT]:** Skill, Certification, OpenSourceContribution, Hackathon, Experience, and ExternalPlatformProfile all carry two common fields, applied consistently rather than ad hoc: a **`source`** enum (`USER_ENTERED` / `DOCUMENT_EXTRACTED` / `API_IMPORTED` / `AI_EXTRACTED` / `ADMIN_VERIFIED` / `EXTERNALLY_VERIFIED`) and a **`verificationStatus`** enum (`UNVERIFIED` / `PENDING_VERIFICATION` / `VERIFIED` / `REJECTED` / `EXPIRED`, applicable where relevant). This is what makes the Evidence model (above) enforceable rather than descriptive-only.

---

## 9. API Requirements

Domains are grouped by capability; exact route naming is finalized in the repository-architecture phase, not here.

- `/auth` — login, logout, token refresh, password reset, role verification.
- `/users` — Super Admin account management (create/deactivate T&P Admins).
- `/students` — core student identity/summary CRUD (self-scoped).
- `/profile/academic` — semester records, prior-education records, backlog history [NEW REQUIREMENT].
- `/profile/skills` — Skill CRUD, with links to Evidence [NEW REQUIREMENT].
- `/profile/projects` — expanded Project Portfolio CRUD [NEW REQUIREMENT].
- `/profile/experience` — Experience entries CRUD [NEW REQUIREMENT].
- `/profile/certifications` — Certification upload/CRUD; verification-status transitions restricted to T&P Admin [NEW REQUIREMENT].
- `/profile/hackathons` — Hackathon portfolio CRUD [NEW REQUIREMENT].
- `/profile/open-source` — Open-source contribution CRUD [NEW REQUIREMENT].
- `/profile/external-platforms` — generic connect/list/sync/disconnect for `{platform}` (github, linkedin, leetcode, codechef, hackerrank, extensible to future platforms) [NEW REQUIREMENT].
- `/profile/completeness` — retrieve the student's Profile Completeness score and category breakdown [NEW REQUIREMENT].
- `/admin/evidence` — T&P Admin review queue for `PENDING_VERIFICATION` certifications/evidence; sets `VERIFIED`/`REJECTED` [NEW REQUIREMENT].
- `/companies` — T&P-Admin-scoped company CRUD.
- `/jobs` — job CRUD/versioning/publish lifecycle (T&P-Admin write; student read of published jobs).
- `/jobs/{id}/requirements` — AI-extracted structured requirements (system-generated, admin-editable).
- `/applications` — application creation (student), status updates (student self-report + T&P outcome recording).
- `/eligibility` — eligibility computation trigger/retrieval, override endpoint (T&P-Admin only).
- `/resumes` — unified resume history: upload, AI generation, versions, export (see ResumeVersion, §8).
- `/skill-gap` — skill gap report retrieval.
- `/preparation` — roadmap generation/retrieval.
- `/questions` (DSA/OA) and `/mcqs` — practice content delivery and attempt submission/scoring.
- `/interviews` — mock interview session lifecycle, transcript, scoring, feedback.
- `/chat` — chatbot session/message endpoints.
- `/notifications` — notification retrieval, preferences, (internal) dispatch triggers.
- `/analytics` — student readiness (self-scoped), institutional analytics (T&P-Admin-scoped).
- `/admin/audit` — audit log retrieval (Super Admin / T&P Admin, scoped by permission).

Deprecated route note: `/students`'s previous responsibility for "projects/certifications/links" (as described in the original v1.0 spec) is now split across the `/profile/*` domains above; this is a documentation correction, not a behavior change, since no implementation existed yet.

Every route above must enforce the RBAC matrix defined in §2 and §10; student-scoped routes must filter by the authenticated user's own `studentId` server-side (never trust a client-supplied ID for data scoping).

---

## 10. Security Requirements

- **Authentication:** credential-based login (email + password) with secure hashing (e.g., bcrypt/argon2). [DESIGN DECISION — algorithm choice deferred to implementation phase]
- **Session strategy:** JWT access tokens (short-lived) + refresh token rotation, per §6.1 stack ("JWT / OAuth / role-based access control"). [SOURCE]
- **RBAC:** enforced at the API gateway/middleware layer for every route, per the role matrix in §2.
- **Password security:** hashing + salting; no plaintext storage; rate-limited login attempts.
- **API security:** input validation on every endpoint; output scoping (never return another user's records); HTTPS-only in any deployed environment.
- **File upload security:** resumes (PDF/DOCX) and certification documents must be validated by type and size, scanned before processing, and processed in an isolated parser (defense against malicious file content). [SOURCE §8.3 implies secure handling of uploaded resume data; extended to certifications, §5.15]
- **Resume/interview transcript privacy:** encrypted at rest; access limited to the owning student and authorized T&P Admins per policy; explicit consent required before interview recording/transcription (FR-131). [SOURCE §8.3]
- **Rate limiting:** applied per-user on AI-invoking endpoints (JD analysis, resume generation, mock interview, chatbot) to bound cost and abuse. [SOURCE §8.2]
- **Secrets management:** AI provider keys and other credentials stored outside source control (environment/secret manager), never client-exposed. [ASSUMPTION — standard practice, not explicitly stated]
- **Audit logging:** all T&P overrides, admin edits to published jobs, evidence/certification verification decisions, and any denied cross-student access attempts are logged immutably (AuditLog entity, §8).
- **Data retention/deletion:** resume, interview, and assessment data retained per a defined policy with a deletion path on student request/graduation. [SOURCE §8.3] **[OPEN QUESTION: exact retention period — proposal does not specify a duration; recommend institution define this, defaulting to "duration of enrollment + 1 year" as a placeholder assumption.]**
- **Expanded sensitive-data coverage [NEW REQUIREMENT]:** the same protections above extend to academic records (SemesterRecord/PriorEducationRecord/BacklogRecord), certificates, coding-platform/GitHub/LinkedIn account links, and student-facing analytics/readiness data — not only resumes and interview transcripts.
- **External integration consent & revocation [NEW REQUIREMENT]:** connecting GitHub/LinkedIn/coding-platform profiles is opt-in per platform; a student can disconnect any integration at any time, which stops future synchronization and, per the retention policy (§17), removes or anonymizes previously cached data on request.
- **Third-party API compliance [NEW REQUIREMENT]:** all external-platform integrations (§5.15, §15.7) must respect each provider's published rate limits and terms of service; the system must never attempt to scrape data a provider does not expose through a sanctioned API, and must degrade to manual/import entry where no compliant integration path exists (this is a hard constraint, not an optimization — see §15.7, §17).
- **Trust boundary on AI/API-sourced data [NEW REQUIREMENT]:** data with `source = AI_EXTRACTED` or `API_IMPORTED` must never be displayed to other users (e.g., T&P Admins reviewing eligibility) without its `verificationStatus` shown alongside it, so a human reviewer is never misled into treating an unverified claim as confirmed.

---

## 11. AI Safety and Governance

- **Human oversight:** T&P Cell retains authority to correct/override AI-generated eligibility results; every override requires a reason and is logged. [SOURCE §8.3]
- **Explainability:** every eligibility result and interview score must be accompanied by a per-criterion/per-dimension explanation, not a bare number. [SOURCE §6.2, §8.3]
- **AI-generated content disclosure:** the UI must visibly mark AI-generated resume text, chatbot responses, interview feedback, and eligibility explanations as AI-generated. [SOURCE §8.3, FR-130]
- **Bias mitigation:** sensitive personal attributes (e.g., gender, religion, caste, name-implied ethnicity) must be excluded from eligibility/ranking inputs unless legally/institutionally mandated; periodic audit of outcomes across demographic groups where legally permissible. [SOURCE §8.3]
- **Sensitive attribute exclusion:** enforced at the data-model level — eligibility rule inputs and skill-matching inputs are restricted to academic/skill fields only (see §8 entities; no demographic fields feed EligibilityResult).
- **T&P override path:** see §5.6, §8, §10 — a first-class, logged capability, not a workaround.
- **Confidence scores:** AI-assisted soft-criteria matches (skills, experience) must carry a confidence indicator so students and T&P Admins can judge reliability, especially for "Partially Satisfied" outcomes (Appendix A.3 example: DSA = "Partially Satisfied / Improvement Recommended").
- **AI audit logs:** every AI call is recorded in AIInteractionLog (§8) with prompt/template version, model identifier, and outcome — required both for debugging and for demonstrating governance to the T&P Cell / evaluators.
- **Prompt/version tracking:** prompt templates and rubrics are versioned artifacts (not inline ad hoc strings), so a scoring change can be traced to a specific version. [ASSUMPTION — proposal does not mandate this explicitly, but it is necessary to satisfy the "Mock Interview Feedback Consistency" metric in §7.2 and the explainability NFR]
- **Model/version tracking:** the AI provider/model name and version used for each call is stored alongside its output, to support reproducibility and future model migration.
- **Claim vs. evidence vs. verification [NEW REQUIREMENT]:** the platform must never present a student claim, an AI extraction, or an API import as equivalent to a verified fact. Every Talent Profile item surfaces its `source` and `verificationStatus` wherever it influences a decision a human or the eligibility engine relies on (§7, §8, §10).
- **External activity is a signal, not proof [NEW REQUIREMENT]:** GitHub commit counts, coding-platform ratings, and similar external activity metrics inform the Skill Gap Analyzer and Placement Readiness Index as weighted signals, never as a binary "skill proven/not proven" determination — a student can be skilled without a public GitHub history, and public activity does not guarantee depth of understanding.

---

## 12. Evaluation Metrics

Directly preserved from the proposal (§7.2), with implementation/testing strategy added.

| Metric | Target | Measurement Method | Implementation Strategy | Testing Strategy |
|---|---|---|---|---|
| Eligibility Accuracy | ≥ 90% | Compare AI/rule-engine eligibility result vs. T&P-verified ground truth set | Deterministic rule engine for hard criteria (§7) minimizes error surface | Curated labeled test set of (student profile, job criteria, expected result) triples; run as part of CI |
| Eligibility Precision | ≥ 90% | Correctly-identified-eligible ÷ predicted-eligible | Same rule engine; log false positives for review | Same labeled set, precision computed per release |
| Eligibility Recall | ≥ 90% | Correctly-identified-eligible ÷ actually-eligible | Same | Same labeled set, recall computed per release |
| F1-Score | ≥ 90% | Harmonic mean of precision/recall | Derived metric | Derived from above |
| Resume Requirement Match | ≥ 80% keyword/requirement coverage | Compare extracted JD requirements vs. resume content | Deterministic coverage scoring (§5.7) — not purely AI-judged, so the metric is reproducible | Automated test comparing generated resumes against known JD/requirement pairs |
| Mock Interview Feedback Consistency | ≥ 80% agreement | Compare AI rubric scores vs. human evaluator scores on sample interviews | Fixed rubric + versioned prompts (§11) | Periodic calibration exercise: human panel scores a sample set, compared against AI scores |
| Average Response Time | ≤ 5s for standard dashboard/API ops | Backend/API performance testing | Caching of readiness scores/analytics snapshots; async processing for AI-heavy calls | Load testing (e.g., k6/JMeter) against staging environment |
| Notification Delivery | ≥ 95% successful delivery | Compare generated notifications vs. delivery logs | Delivery status tracked per notification; retry on transient failure | Integration test against email/push provider sandbox |
| Chatbot Resolution Rate | ≥ 80% on defined FAQ/support test set | Evaluate correct responses on a curated question set | RAG grounded in curated KnowledgeBaseDocuments | Held-out FAQ test set scored per release |

**Additional implementation-level metrics for the Talent Profile Layer [NEW REQUIREMENT — not in the original proposal's §7.2 table; added to validate the new requirements, not to replace the proposal's official metrics above]:**

| Metric | Target | Measurement Method | Implementation Strategy | Testing Strategy |
|---|---|---|---|---|
| Profile Completeness Score Determinism | 100% reproducible | Same profile state must always yield the same completeness % under a given formula version | Pure deterministic formula (§7); no AI/randomness in the calculation | Unit tests: fixed profile fixtures → expected % |
| External Sync Success Rate | ≥ 90% of attempted syncs (GitHub/coding platforms) succeed or fail gracefully with a clear status, excluding third-party outages | Compare sync attempts vs. sync outcomes in logs | Retry with backoff; explicit failure states rather than silent no-ops | Integration test against provider sandbox/mocked API |
| Resume Extraction Review Rate | 100% of AI-extracted resume content is surfaced to the student for confirmation before being persisted | Audit ResumeVersion/AI-extraction flow | Extraction pipeline writes to a "pending confirmation" state, not directly to profile fact | Workflow test asserting no auto-commit path exists |

---

## 13. Edge Cases

Consolidated and expanded from the prompt's checklist plus cases discovered during module analysis.

**Profile / Data Quality**
- Incomplete student profile at eligibility-check time (missing CGPA, missing skills, missing graduation year) → return explicit "insufficient data" per missing field, not a false negative.
- Invalid CGPA (out of 0–10 or 0–4 range depending on institution scale, non-numeric input) → validation rejects at input time.
- Contradictory job requirements (e.g., "0 backlogs" and "backlogs allowed" both present from a bad JD paste) → Job Description Analyzer flags conflict for T&P Admin review rather than auto-resolving.

**Job Lifecycle**
- Expired job still receiving applications → application blocked, UI shows "closed."
- Job eligibility criteria changed after students already received an EligibilityResult → prior results flagged "outdated, recompute" rather than silently mutated or silently stale.
- Duplicate job posting (same company/role re-entered) → warn T&P Admin on likely duplicate (name+role+deadline heuristic) before publish.
- Company deleted while historical jobs reference it → soft-delete only; historical Applications/Analytics retain the company reference.
- Admin modifying a published job that students already applied to → creates new JobVersion; affected students' EligibilityResults and in-flight ResumeVersions are flagged for re-check, not silently invalidated.

**Applications**
- Duplicate application attempt (same student, same job) → blocked via unique constraint, user-facing message shown.

**Resume Processing**
- Resume parsing failure (unreadable content) → user notified with actionable message; generation falls back to profile-only data (skip parsing) rather than hard failure.
- Corrupted PDF / unsupported file type → rejected at upload with clear error, not passed to the AI pipeline.
- Multiple resume versions accumulate for the same student → all retained as ResumeVersion history (§8); UI distinguishes uploaded vs. generated vs. job-specific rather than presenting an unlabeled list. **[NEW]**
- AI extraction from an uploaded resume is incorrect (wrong skill, mis-parsed date) → student can review and correct before it is committed to the profile; incorrect extraction is never silently trusted. **[NEW]**
- Student rejects AI-extracted resume data outright → extraction discarded for that field; profile falls back to prior/manual value, not a blank. **[NEW]**

**Academic Records [NEW]**
- Conflicting academic records (e.g., a re-entered semester CGPA that contradicts a prior SemesterRecord) → prior record is not overwritten silently; system flags the conflict for student/T&P review.
- Student changes/corrects a previously entered CGPA → creates an updated record while preserving history (§8 SemesterRecord is append-oriented, not overwrite-oriented); dependent EligibilityResults are flagged for recompute (same pattern as job-criteria changes, above).

**External Profile Integrations (GitHub / LinkedIn / Coding Platforms) [NEW]**
- Invalid GitHub URL/username entered → validated at input time; sync not attempted until corrected.
- GitHub profile does not exist / was deleted → sync fails gracefully; ExternalPlatformProfile marked with a clear error state, not silently emptied.
- Private GitHub account or private repositories → only public data is imported; the system never assumes or requests access to private data.
- GitHub API rate limit reached → sync backs off and retries later; student sees "last synced at [time]" rather than a hard failure.
- Referenced repository later deleted upstream → cached last-known statistics retained with their `lastSyncedAt` timestamp, clearly marked as possibly stale.
- LinkedIn integration unavailable (no official API access) → system falls back to manual entry/import; never attempts unauthorized scraping (§10, §15.7).
- Invalid or non-existent coding-platform username → validated/surfaced as an error rather than silently stored as a broken link.
- Coding-platform API/service unavailable → sync attempt fails gracefully; existing cached statistics remain visible with a staleness indicator.
- Stale coding-platform statistics (sync overdue) → UI surfaces the `lastSyncedAt` age rather than presenting old data as current.
- Revoked/disconnected external integration → future syncs stop immediately; cached data handled per the retention policy (§10, §17), not left silently indexed as if still connected.
- Failed or partial synchronization (e.g., some repos imported, others time out) → partial success is recorded as such, not reported as a full success.

**Certifications & Evidence [NEW]**
- Duplicate certificate uploaded (same credential re-uploaded) → detected via credential ID/name+issuer heuristic; student warned rather than silently duplicating.
- Expired certification → status transitions to `EXPIRED` (not silently removed); still visible in profile history but excluded from active "verified skill" evidence.
- Forged or unverifiable certificate → cannot be auto-detected in MVP (Advanced Verification Layer is future scope, §5.16); MVP mitigation is that upload alone never sets `VERIFIED` — only explicit T&P Admin review does.
- Duplicate project or duplicate achievement entry → detected via name+date+student heuristic; student warned before creating a near-duplicate record.
- Verification pending beyond a reasonable window → surfaced to the student as "pending review" rather than presented as either verified or rejected.
- Verification rejected → reason recorded and shown to the student (mirrors the EligibilityOverride reason pattern, §5.6) so the rejection is not opaque.
- External service outage during a verification-adjacent check (e.g., a trusted-source API used to auto-verify an LMS-issued certificate) → falls back to manual/pending verification rather than blocking the certification record entirely.

**AI Service Reliability**
- AI API failure / timeout (JD analysis, resume generation, eligibility soft-match, mock interview, chatbot) → request enters retry/queued state; user sees "processing" rather than a silent hang or crash; after N retries, surfaced as a failure state with manual retry option.
- Malformed AI response (fails schema validation, §7) → treated as a failure, not persisted; logged to AIInteractionLog; retried once, then surfaced to user/admin.
- Insufficient question bank for a topic/difficulty combination → system reduces the practice set size and informs the student rather than blocking the module.
- Insufficient interview response data (student gives extremely short/no answers) → scoring reflects "insufficient data to evaluate [dimension]" rather than a fabricated low/high score.
- Interview session interrupted (network drop mid-interview) → session marked incomplete/resumable where feasible; partial transcript retained, not silently discarded.

**Notifications**
- Notification delivery failure → retried per policy; failure logged for the ≥95% metric tracking (§12).

**Concurrency / Access**
- Concurrent updates (two T&P Admins editing the same job simultaneously) → optimistic concurrency check (version conflict surfaced) rather than last-write-wins silent overwrite.
- Network failure mid-transaction (e.g., during application submission) → idempotent submission handling to avoid partial/duplicate records.
- Unauthorized access attempt (student requesting another student's record, or a non-admin hitting an admin route) → rejected at authorization layer, logged as a security/audit event (§10, §11).
- Eligibility override by a T&P Admin after the fact → allowed, but always logged with reason and does not retroactively alter the original AI-derived EligibilityResult record (append an override, don't mutate history).

**Cost / Rate Limits**
- AI API cost/rate limits reached (e.g., during a placement-season traffic spike) → lower-cost/cached paths prioritized; premium AI functions (e.g., full mock interview) may be queued or rate-limited per user, with the user informed rather than the request silently failing. [SOURCE §8.2 mitigation strategy]

---

## 14. MVP vs Future Scope

### 14.1 MVP (build now)
Directly the modules and FRs enumerated in §3 and §5.1–§5.15, which correspond to the proposal's "Expected Deliverables" (§7.3) and "Major Modules" table rows 1–13 (§5.3), now including the expanded Talent Profile requirements:
- Student Dashboard, T&P/Admin Dashboard, Company Management, Job Management
- Job Description Analyzer, AI Eligibility Engine (with deterministic hard-criteria rules)
- ATS Resume Builder, Skill Gap Analyzer
- DSA/OA Practice, CS Fundamentals MCQs
- AI Mock Interview, Placement Chatbot
- Notification Service, Placement Analytics
- **Student Talent Profile & Evidence Layer [EXPANDED, NEW REQUIREMENT]** — full data capture and manual/URL entry for all categories in §5.15 (academic history, skills+evidence, project portfolio, hackathons, open-source, certifications, resume history, experience), the unified evidence/verification-status model, profile completeness scoring, and **human (T&P Admin) verification** of certifications/evidence. Within this:
  - **MVP — GitHub:** connect a GitHub username/URL and import public data (repos, languages, stars/forks, pinned repos) via GitHub's public REST API, since this is a stable, freely-available, well-documented API. [DESIGN DECISION]
  - **MVP — LinkedIn:** manual entry / structured import of permitted fields only (headline, education, experience, skills). **Live LinkedIn API synchronization is explicitly deferred**, because LinkedIn's official API requires a partnership/approval process not assumed available to this project — see §15.7, §17 (open question). [DESIGN DECISION]
  - **MVP — Coding platforms (LeetCode/CodeChef/HackerRank):** manual profile-URL/username entry is MVP for all three. Automated statistic sync is attempted only where a stable, ToS-compliant integration path exists per platform at implementation time, evaluated individually rather than assumed uniformly available — treat each platform's live sync as best-effort/Phase-2-within-MVP, never a blocking dependency for the rest of the module. [DESIGN DECISION — see §15.7]

### 14.2 Explicitly Future Scope (do not build in MVP)
Directly from the proposal's Future Scope (§9.3) and the "Advanced Verification Layer" (§5.3 row 14, explicitly future in the proposal text: "Future module for achievement and project authenticity checks"), updated to reflect the new Talent Profile requirements:
1. Direct recruiter/company portal access and skill-based candidate discovery.
2. Cross-college placement and talent discovery network.
3. **Automated/algorithmic verification** of GitHub/hackathon/open-source achievements (e.g., cross-referencing commit authorship, detecting fabricated contribution claims). MVP already includes *basic* GitHub/hackathon/open-source data capture and *human* verification (§14.1) — what remains future is verification *automation*, consistent with §5.16's MVP/future boundary. [Clarified from the original proposal's Future Scope item 19, which is superseded by this more precise split]
4. Advanced certificate/project authenticity verification (Advanced Verification Layer, forensic/document-analysis-based).
5. AI assessment proctoring and anti-cheating mechanisms.
6. Predictive placement analytics and skill-demand forecasting (beyond descriptive institutional analytics).
7. Salary and career-path recommendation models.
8. Multi-agent AI architecture for job analysis/preparation/interview/analytics (MVP uses single-purpose AI calls per module, not an agentic orchestration layer).
9. Campus skill heatmaps and institutional training recommendations.
10. **Live LinkedIn API integration** [NEW — deferred per §14.1 above pending confirmed API access, §17].
11. **Guaranteed automated sync for every coding platform** [NEW — MVP supports manual entry universally and automated sync only where feasible per-platform; a fully automated multi-platform sync layer with guaranteed freshness is a future hardening effort].

**Guardrail:** if any MVP module's implementation is tempted to reach for a future-scope capability (e.g., treating an unverified GitHub import as proof of skill inside MVP Skill Gap Analyzer, or auto-verifying a certificate), that must be flagged and deferred, not quietly absorbed into MVP scope.

---

## 15. Technology Decision Matrix

The proposal leaves several choices open ("MongoDB or PostgreSQL," etc., §6.1). Recommendations below are **[DESIGN DECISION]**s made for this spec; the repository-architecture phase will implement against them unless overridden.

### 15.1 Database: **PostgreSQL** (recommended over MongoDB)
| Factor | PostgreSQL | MongoDB |
|---|---|---|
| Data shape fit | Strong fit — entities are highly relational (Student↔Job↔Application↔EligibilityResult↔Company), and eligibility/analytics queries are join- and aggregate-heavy | Weaker fit — relational joins across many entities are awkward; would require heavy denormalization |
| Transactional integrity | Native ACID transactions — important for Application creation (uniqueness), EligibilityOverride audit writes, and concurrent job edits | Multi-document transactions supported but less idiomatic; historically weaker guarantees |
| Structured + semi-structured data | JSONB columns handle AI-extracted JobRequirement / flexible resume content without giving up relational integrity elsewhere | Native strength for this, but at the cost of relational integrity everywhere else |
| Analytics/reporting | Strong SQL aggregation, indexing, and reporting ecosystem — directly serves institutional analytics (§5.14) | Aggregation pipeline is capable but more complex for multi-entity rollups |
| Team/ecosystem fit | Mature ORMs (Prisma, TypeORM, SQLAlchemy) work equally well with Node.js and Python/FastAPI, both of which are in the stack | Equally available, but doesn't offset the relational-fit disadvantage here |
| **Verdict** | **Recommended as the single primary datastore for MVP.** | Not recommended as primary; could be revisited only if a specific future feature (e.g., large-scale unstructured document search) demands it. |

### 15.2 Backend: **Node.js/Express (core APIs) + Python/FastAPI (AI services)** — hybrid, as the proposal's stack table already suggests (§6.1: "Node.js, Express.js; Python/FastAPI for AI services")
- Node/Express: auth, CRUD, RBAC, job/application/notification management — matches the React/Next.js frontend team skillset, minimizes context-switching for core CRUD.
- Python/FastAPI: JD analysis, eligibility soft-matching, resume generation, skill-gap embeddings, mock interview orchestration — Python's NLP/AI ecosystem (spaCy, sentence-transformers, LLM SDKs, PDF parsing libs) is materially stronger here.
- **Trade-off accepted:** two backend runtimes increase operational complexity (two deploy targets, two dependency ecosystems) versus a single-stack approach. This is accepted because the AI workloads are genuinely distinct in tooling needs from CRUD workloads, and the proposal's own stack table already anticipates this split.

### 15.3 Frontend: **Next.js (React) + Tailwind CSS** [SOURCE §6.1 — proposal's own choice, adopted as-is]
- SSR/ISR benefits for dashboards with frequently-changing data (job feed, analytics).
- Directly matches the proposal's stated stack; no alternative evaluated since the proposal did not leave this option ambiguous.

### 15.4 Authentication: **JWT with role-based middleware** [SOURCE §6.1]
- Access + refresh token pattern (§10), role claims checked per-route.

### 15.5 AI/ML: **LLM APIs (primary) + lightweight Python NLP/embeddings for deterministic-adjacent tasks** [SOURCE §6.1]
- LLM used only where genuinely needed (extraction, phrasing, generation) per the §7 rules/AI split — not used for tasks that can be deterministic (hard eligibility, DSA/OA/MCQ scoring).
- scikit-learn / sentence-transformers-class libraries for embeddings-based skill-gap similarity, which is cheaper and more consistent than an LLM call for that specific sub-task.

### 15.6 Deployment: **Vercel (frontend) + Render/AWS (backend services)** [SOURCE §6.1]
- Frontend on Vercel fits Next.js natively.
- Backend/AI services on Render (simpler ops, good MVP fit) with a documented migration path to AWS if institutional scale requires it later. **[OPEN QUESTION: does the institution have existing cloud infrastructure/preference (e.g., an AWS educational credit) that should override this default?]**

### 15.7 External Profile Integration Approach **[NEW REQUIREMENT — design decision]**
| Platform | API Reality | MVP Approach |
|---|---|---|
| GitHub | Stable, free, well-documented public REST/GraphQL API for public repos/profile data | **Automated import** of public data (repos, languages, stars/forks, pinned repos). Private data never accessed. |
| LinkedIn | Official API access is tightly gated behind LinkedIn Partner Programs; unsanctioned scraping violates LinkedIn's terms of service and is explicitly out of bounds (§10) | **Manual entry / student-provided import only** in MVP. Live API sync is Future Scope pending confirmed partner access (§17, open question). |
| LeetCode / CodeChef / HackerRank | No single platform offers a uniform, officially-supported public API; availability and stability vary by platform and change over time | **Extensible adapter pattern:** each platform gets its own adapter behind the shared `ExternalPlatformProfile` model (§8). Manual username/URL entry is the guaranteed MVP baseline for all three; an adapter attempts automated sync only where a stable, ToS-compliant path exists at implementation time, and degrades to manual data with a "last synced" / "unsynced" indicator otherwise. |
| Future platforms | Unknown | Because `ExternalPlatformProfile` is generic (platform, username, profileUrl, statistics, achievements, lastSyncedAt, verificationStatus, source), adding a new platform requires a new adapter, not a schema or architecture change (§4 Extensibility NFR). |

**Rationale:** the proposal's requirement (§3 of the new requirements) explicitly warns against assuming unrestricted access ("Respect GitHub API permissions and rate limits," "Do not assume unrestricted LinkedIn scraping") and against hardcoding the architecture around a fixed platform list. The adapter-based, manual-entry-first design satisfies both constraints without blocking MVP delivery on any single third party's API availability.

---

## 16. Requirements Traceability Matrix

| Req ID | Proposal Section | Module | API | DB Entity | Frontend Feature | AI Component | Test Case Focus |
|---|---|---|---|---|---|---|---|
| FR-001/002 | §6.1, §8.3 | Auth/RBAC | `/auth`, all scoped routes | User, Student, Admin | Login, route guards | — | Cross-student access denial |
| FR-010/011 | §3.3-1, §5.1 | Student Dashboard | `/jobs`, `/eligibility/{jobId}` | Job, EligibilityResult | Job feed with eligibility badge | Eligibility Engine | Feed shows correct eligibility per student |
| FR-020/021/022 | §2.1, §8.2 | Job Management | `/jobs`, `/admin/jobs` | Job, JobVersion | Job create/edit/publish form | — | Versioning on edit, publish gate |
| FR-030 | §5.3-3 | Job Description Analyzer | `/jobs/{id}/requirements` | JobRequirement | Requirement review panel (admin) | LLM extraction (schema-enforced) | Schema-validation test, malformed-output handling |
| FR-040/041/042 | §5.3-4, App. A.3 | Eligibility Engine | `/eligibility` | EligibilityResult | Eligibility report view | Rule engine + LLM (soft criteria) | ≥90% accuracy/precision/recall test set (§12) |
| FR-043 | §8.2, §8.3 | Eligibility override | `/eligibility/override` | EligibilityOverride | Override form (admin) | — | Override logged, reason required |
| FR-050/051/052 | §2.1, §5.3-5 | ATS Resume Builder | `/resumes` | ResumeVersion | Resume builder + export | LLM (rewrite) + deterministic scoring | ≥80% requirement match test (§12) |
| FR-060 | §5.3-6 | Skill Gap Analyzer | `/skill-gap` | SkillGapReport, Skill, Evidence | Skill gap visualization | Embeddings/semantic similarity | Present/Weak/Missing classification accuracy |
| FR-070/071/072 | §5.3-7/8, App. A.1 | DSA/OA + MCQ + Roadmap | `/questions`, `/mcqs`, `/preparation` | Question, MCQQuestion, PracticeSession | Practice modules, roadmap view | Deterministic scoring; optional AI tagging | Correct scoring against answer key |
| FR-080/081/082 | §2.1, App. A.1 | AI Mock Interview | `/interviews` | InterviewSession | Interview UI + feedback report | LLM (question gen + rubric scoring) | ≥80% agreement with human evaluators (§12) |
| FR-090 | §5.3-10 | Placement Chatbot | `/chat` | ChatSession/Message, KnowledgeBaseDocument | Chat widget | LLM + RAG | ≥80% resolution on FAQ test set (§12) |
| FR-100 | §5.3-11 | Notification Service | `/notifications` | Notification | Notification center | — | ≥95% delivery test (§12) |
| FR-110/111 | §5.3-12, App. A.4 | Placement Analytics | `/analytics` | ReadinessScore, AnalyticsSnapshot | Readiness report, admin dashboard | Deterministic aggregation formula | Formula correctness given fixed inputs |
| FR-120 | §5.3-13 | Student Talent Profile & Evidence Layer | `/profile/*` | Project, Certification, ExternalPlatformProfile (superseded/expanded by FR-200–213 below) | Profile editor | — | CRUD correctness |
| FR-130/131 | §8.3 | Cross-cutting (Governance) | all AI-invoking routes | AIInteractionLog | AI-disclosure UI badges, consent prompts | — | Disclosure rendered on every AI output; consent gate before resume/interview processing |
| FR-200 | NEW REQUIREMENT §1 | Student Talent Profile & Evidence Layer (§5.15) | `/profile/academic` | SemesterRecord, PriorEducationRecord, BacklogRecord | Academic history editor | — | Multi-semester history preserved, not overwritten |
| FR-201 | NEW REQUIREMENT §2 | Student Talent Profile & Evidence Layer | `/profile/skills` | Skill, Evidence | Skills editor with evidence links | Embeddings (via Skill Gap Analyzer, §5.8) | Skill-to-evidence link integrity |
| FR-202 | NEW REQUIREMENT §3 | Student Talent Profile & Evidence Layer | `/profile/external-platforms` (platform=github) | ExternalPlatformProfile | GitHub connect/sync UI | API import (no LLM required) | Public-only data import; graceful failure on invalid/private profile (§13) |
| FR-203 | NEW REQUIREMENT §4 | Student Talent Profile & Evidence Layer | `/profile/external-platforms` (platform=linkedin) | ExternalPlatformProfile | LinkedIn manual-entry form | Optional light NLP on free text | Source field correctly distinguishes user-entered vs. imported (§13) |
| FR-204 | NEW REQUIREMENT §5 | Student Talent Profile & Evidence Layer | `/profile/external-platforms` (platform=leetcode/codechef/hackerrank/…) | ExternalPlatformProfile | Coding-platform connect UI | — | New platform addable without schema change (§15.7) |
| FR-205 | NEW REQUIREMENT §6 | Student Talent Profile & Evidence Layer | `/profile/open-source` | OpenSourceContribution, Evidence | Open-source contributions editor | — | User-declared vs. verified distinction enforced |
| FR-206 | NEW REQUIREMENT §7 | Student Talent Profile & Evidence Layer | `/profile/hackathons` | Hackathon | Hackathon portfolio editor | — | Feeds ATS Resume Builder correctly (§5.7) |
| FR-207 | NEW REQUIREMENT §8 | Student Talent Profile & Evidence Layer | `/profile/certifications`, `/admin/evidence` | Certification | Certification upload + admin verification queue | — | Upload never auto-sets `VERIFIED` (§13) |
| FR-208 | NEW REQUIREMENT §9 | Student Talent Profile & Evidence Layer / ATS Resume Builder | `/resumes` | ResumeVersion | Resume history view | LLM extraction (reviewable) | Prior versions never overwritten; extraction requires confirmation |
| FR-209 | NEW REQUIREMENT §10 | Student Talent Profile & Evidence Layer | `/profile/experience` | Experience | Experience editor | — | CRUD correctness |
| FR-210 | NEW REQUIREMENT §11 | Student Talent Profile & Evidence Layer | `/profile/projects` | Project | Project portfolio editor | — | CRUD correctness; hackathon linkage |
| FR-211 | NEW REQUIREMENT §12 | Student Talent Profile & Evidence Layer | cross-cutting on `/profile/*` | Evidence | Evidence indicator on every claim | — | Claim/evidence/verification triad enforced everywhere it applies |
| FR-212 | NEW REQUIREMENT §13 | Student Talent Profile & Evidence Layer | cross-cutting on `/profile/*` | (source field on Skill/Certification/etc.) | Source badges in UI | — | Source tag accuracy per item |
| FR-213 | NEW REQUIREMENT §14 | Student Talent Profile & Evidence Layer | `/profile/completeness` | ProfileCompletenessScore | Completeness meter | — | Determinism test (§12) |

---

## 17. Open Questions

These require a decision from the user, the project guide, or the T&P Cell before the affected area is finalized. Development on unrelated MVP areas is not blocked by these.

1. **Project Guide details** (name, designation, email) are marked "To be filled" in the proposal (§1.3) — needed for the eventual approval page, not for engineering work.
2. **Sponsorship status** with the Training & Placement Cell is "To be confirmed" (§1.4) — affects whether real T&P data/process access is available for realistic testing (§8.1 notes this dependency).
3. **Does the HOD/Department Authority need actual system access** (i.e., is "HOD/Department Authority" in the approval table (§10.2) a Super-Admin-equivalent login, or purely a physical sign-off role)? Affects whether §2.3's Super Admin role needs to map to a real person/login at this stage.
4. **Data retention period** for resumes/interview transcripts/assessment data — the proposal requires "appropriate retention and deletion policies" (§8.3) but does not specify a duration.
5. **Uptime/availability target** — not specified in the proposal; §4 currently assumes 99% during active placement seasons pending confirmation.
6. **Accessibility standard** — not addressed in the proposal; §4 assumes WCAG 2.1 AA as a reasonable default for an academic platform.
7. **Cloud infrastructure preference** — does the institution already have AWS/Azure/GCP credits or an existing account that should override the Render-first deployment recommendation in §15.6?
8. **Does the platform perform the actual job application submission**, or does it only track that a student clicked through to the official company/T&P link? §6.2 assumes the latter (tracking only) based on the proposal's phrase "official company or T&P application link," but this should be confirmed.
9. **T&P Admin visibility into student-private artifacts** (e.g., can a T&P Admin view a student's generated resume draft, or only aggregate eligibility/readiness data?) — §2.2 assumes least-privilege (no) pending confirmation.
10. **Voice-based mock interviews** — the stack table lists speech-to-text/optional text-to-speech (§6.2), but the proposal doesn't state whether voice is required for MVP or a stretch feature within MVP. Currently treated as optional/deferred-if-needed within the AI Mock Interview module, not a hard MVP requirement.
11. **LinkedIn API access [NEW]** — does the team/institution have (or can obtain) official LinkedIn API partner access? §14.1/§15.7 currently assume no, and scope MVP LinkedIn support to manual entry only. If access exists or is obtainable, live sync could move into MVP.
12. **Priority/must-have coding platforms [NEW]** — the new requirements name LeetCode, CodeChef, and HackerRank explicitly; is manual entry sufficient for all three in MVP, or is automated sync for a specific one (e.g., LeetCode, likely the most-used by students) a hard MVP requirement? Affects adapter-development priority in §15.7.
13. **Certificate/evidence verification ownership [NEW]** — §5.15/§2.2 assume T&P Admin staff will manually review and mark student-submitted certifications/evidence as `VERIFIED`/`REJECTED`. Does the T&P Cell have the staffing bandwidth for this, or should verification be deferred/optional in practice for MVP (i.e., most items remain `UNVERIFIED` and that's acceptable)?
14. **Profile Completeness formula ownership [NEW]** — FR-213 requires a documented, configurable scoring formula; who defines the category weights — the engineering team as a sensible default, or does the T&P Cell/institution want input (e.g., weighting academic performance higher than GitHub activity)?
15. **External sync frequency/budget [NEW]** — how often should GitHub/coding-platform data be refreshed (on-demand only, daily, weekly)? Affects rate-limit budgeting (§10) and the "sync freshness" NFR (§4). No target specified by either the original proposal or the new requirements.

---

*End of Master Project Specification. No application code, schemas, or boilerplate have been created. Next step (pending user instruction): repository architecture and file structure.*
