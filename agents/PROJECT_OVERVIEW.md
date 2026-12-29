# PLACIVO — PROJECT OVERVIEW

## 1. PROJECT IDENTITY

Project Name: PLACIVO

Full Name: Intelligent Campus Placement & Career Preparation Platform

Theme:
AI-Powered Talent Intelligence, Campus Placement & Career Preparation Ecosystem

Domain:
Education + Campus Placement + Artificial Intelligence + Career Preparation

Primary Users:
- Students
- Training & Placement (T&P) Cell
- T&P Administrators
- Authorized Institutional Administrators


---

# 2. PROJECT PURPOSE

PLACIVO is an AI-powered campus placement intelligence and career preparation
platform.

The platform centralizes official college placement opportunities and connects
each opportunity with personalized student preparation.

The system is designed to reduce dependency on fragmented communication
channels such as WhatsApp groups, notices, emails, and spreadsheets.

The central idea of PLACIVO is:

Company Opportunity
→ Job Description
→ Requirement Extraction
→ Eligibility Analysis
→ Skill Gap Analysis
→ Job-Specific Resume
→ Personalized Preparation
→ DSA/OA Practice
→ CS Fundamentals
→ AI Mock Interview
→ Placement Readiness
→ Application Tracking
→ Placement Analytics


---

# 3. CORE PROBLEM

Traditional campus placement workflows are fragmented.

Students may need to:

- Monitor multiple communication channels.
- Find company announcements manually.
- Check eligibility manually.
- Understand job requirements themselves.
- Prepare generic resumes.
- Search separately for company-specific preparation.
- Practice DSA and online assessments on different platforms.
- Prepare for interviews without job-specific guidance.
- Track deadlines manually.

The T&P Cell may need to:

- Repeatedly communicate opportunities.
- Verify eligibility manually.
- Maintain company and job information.
- Track applications and recruitment progress.
- Monitor student readiness.
- Analyze skill gaps and placement trends.

PLACIVO provides a centralized workflow connecting placement opportunities
with preparation.


---

# 4. MAIN OBJECTIVE

The main objective is to build an AI-enabled campus placement intelligence
platform that:

1. Centralizes verified company placement opportunities.
2. Evaluates student eligibility.
3. Explains eligibility decisions.
4. Generates job-specific ATS-friendly resumes.
5. Identifies student skill gaps.
6. Provides personalized preparation.
7. Provides DSA and online assessment preparation.
8. Provides CS fundamentals practice.
9. Conducts AI-powered mock interviews.
10. Provides placement-related AI assistance.
11. Generates placement-readiness insights.
12. Provides student and institutional placement analytics.


---

# 5. PRIMARY USER ROLES

## 5.1 STUDENT

Students can:

- Register/login.
- Maintain their profile.
- Add academic information.
- Add skills.
- Add projects.
- Add certifications.
- Add achievements.
- View verified placement opportunities.
- Check eligibility.
- Understand eligibility reasons.
- Analyze skill gaps.
- Generate job-specific resumes.
- Practice DSA/OA.
- Practice CS fundamentals.
- Take AI mock interviews.
- Receive interview feedback.
- Use the placement chatbot.
- Receive notifications.
- Track placement activity.
- View placement-readiness information.


## 5.2 T&P ADMINISTRATOR

T&P administrators can:

- Create and manage companies.
- Create placement opportunities.
- Define eligibility criteria.
- Publish verified opportunities.
- Edit job information.
- Manage recruitment information.
- Monitor placement drives.
- Monitor applications.
- View placement analytics.
- Review AI-generated information.
- Override AI-generated eligibility when official criteria require it.


---

# 6. CORE PLATFORM WORKFLOW

The primary PLACIVO workflow is:

T&P ADMIN
    ↓
Create Company
    ↓
Create Job / Placement Opportunity
    ↓
Define Eligibility Criteria
    ↓
Verify & Publish Opportunity
    ↓
Student Views Opportunity
    ↓
Job Description Analyzer
    ↓
Extract Skills / Qualifications / Requirements
    ↓
Eligibility Engine
    ↓
Eligible / Partially Eligible / Not Eligible
    ↓
Skill Gap Analysis
    ↓
ATS Resume Builder
    ↓
Personalized Preparation Roadmap
    ↓
DSA / OA Practice
    ↓
CS Fundamentals
    ↓
AI Mock Interview
    ↓
Interview Feedback
    ↓
Placement Readiness
    ↓
Application Tracking
    ↓
Placement Analytics


---

# 7. MAJOR MODULES

PLACIVO consists of the following major modules:

1. Authentication & Authorization
2. Student Profile
3. Company Management
4. Job / Placement Opportunity Management
5. Job Description Analyzer
6. AI Eligibility Engine
7. ATS Resume Builder
8. Skill Gap Analyzer
9. DSA / Online Assessment Practice
10. CS Fundamentals MCQs
11. AI Mock Interview
12. Placement Chatbot
13. Notification Service
14. Placement Analytics
15. Talent Profile Layer
16. Advanced Verification Layer


---

# 8. AUTHENTICATION & AUTHORIZATION

Responsible for:

- User authentication.
- Login/logout.
- Role management.
- Student/admin access.
- JWT/OAuth where applicable.
- Role-based access control.

Security rule:

Users must only access functionality and information permitted by their role.

Students must never access another student's private information.


---

# 9. STUDENT PROFILE

The student profile is the foundation for multiple PLACIVO modules.

Possible information:

- Academic information.
- Branch.
- CGPA.
- Graduation year.
- Backlog information.
- Technical skills.
- Projects.
- Certifications.
- Achievements.
- Hackathons.
- GitHub/profile information where supported.

Student profile data can be consumed by:

Student Profile
    ↓
Eligibility
    ↓
Skill Gap
    ↓
Resume
    ↓
Preparation
    ↓
Mock Interview
    ↓
Analytics


---

# 10. COMPANY MANAGEMENT

T&P administrators can:

- Create companies.
- Update companies.
- Manage company information.
- Associate placement opportunities with companies.

Company information must be managed by authorized administrators.


---

# 11. JOB / PLACEMENT OPPORTUNITY MANAGEMENT

A placement opportunity can contain:

- Company.
- Job role.
- Job description.
- Eligible branches.
- Minimum CGPA.
- Backlog requirements.
- Required skills.
- Certifications.
- Selection process.
- Assessment details.
- Application deadline.
- Official application link.

Important:

The T&P Cell is responsible for official placement information.

AI must not invent or silently modify official company requirements.


---

# 12. JOB DESCRIPTION ANALYZER

The Job Description Analyzer processes company job descriptions.

It extracts structured information such as:

- Job role.
- Required technical skills.
- Qualifications.
- Certifications.
- Responsibilities.
- Assessment requirements.
- Important keywords.
- Relevant requirements.

Possible technologies:

- NLP.
- LLM.
- Structured prompting.
- Rule-based extraction.

The output should be structured so that other PLACIVO modules can consume it.

Example:

Job Description
    ↓
JD Analyzer
    ↓
Structured Requirements
    ├── Skills
    ├── Qualifications
    ├── Certifications
    ├── Experience
    ├── Assessment
    └── Keywords


---

# 13. AI ELIGIBILITY ENGINE

The eligibility engine compares:

Student Profile
        +
Job Requirements
        ↓
Eligibility Result


Eligibility should be explainable.

Example:

Requirement:
Branch = CSE / IT / CSBS

Student:
CSBS

Result:
Satisfied


Requirement:
CGPA >= 7.5

Student:
8.55

Result:
Satisfied


Requirement:
No active backlogs

Student:
0 active backlogs

Result:
Satisfied


Requirement:
DSA = Intermediate

Student:
DSA = Intermediate / weak

Result:
Partially Satisfied
Recommendation = Improvement Required


## IMPORTANT ELIGIBILITY RULE

Hard eligibility criteria should be handled using deterministic rules
where possible.

Examples:

- Branch.
- CGPA.
- Graduation year.
- Backlogs.
- Required academic qualification.

AI may assist with:

- Requirement extraction.
- Semantic interpretation.
- Skill relevance.
- Semantic matching.
- Explanation generation.

AI must NOT silently override official hard eligibility rules.

T&P administrators retain authority over official eligibility decisions.


---

# 14. SKILL GAP ANALYZER

The Skill Gap Analyzer compares:

Required Job Skills
        VS
Student Skills

It identifies:

- Matching skills.
- Missing skills.
- Weak skills.
- Recommended improvement areas.

Possible techniques:

- Semantic similarity.
- Rule-based scoring.
- NLP.
- LLM-assisted analysis.

Output should help create the student's personalized preparation roadmap.


---

# 15. ATS RESUME BUILDER

The ATS Resume Builder creates a job-specific resume.

Inputs:

Student Profile
+
Skills
+
Projects
+
Experience
+
Achievements
+
Job Description

Output:

Job-Specific ATS-Friendly Resume


The resume should:

- Highlight relevant skills.
- Prioritize relevant projects.
- Align terminology with the job description.
- Improve requirement/keyword coverage.
- Remain truthful to the student's actual information.

The AI must NEVER fabricate:

- Experience.
- Projects.
- Skills.
- Certifications.
- Achievements.
- Employment.
- Education.
- Any other student information.


---

# 16. PREPARATION SYSTEM

PLACIVO connects job requirements directly to student preparation.

Preparation may include:

## DSA / Online Assessment

- Coding problems.
- DSA practice.
- Aptitude.
- Online assessment practice.
- Company-oriented assessment preparation.
- Performance tracking.

## CS Fundamentals

Topic-wise practice for core CS subjects.

Examples:

- Operating Systems.
- DBMS.
- Computer Networks.
- OOP.
- Other relevant CS fundamentals.

## Personalized Preparation

The preparation roadmap should consider:

Job Requirements
+
Student Skill Gaps
+
Assessment Requirements
+
Student Performance


---

# 17. AI MOCK INTERVIEW

The AI Mock Interview system provides job-specific interview practice.

It can generate:

- Technical questions.
- Behavioral questions.
- Job-specific questions.
- Profile-based questions.

The system can evaluate:

- Technical knowledge.
- Problem solving.
- Communication.
- Confidence.
- Answer relevance.
- Job fit.

The evaluation should use structured rubrics.

The output should include:

- Scores.
- Strengths.
- Weaknesses.
- Improvement recommendations.

AI interview feedback is advisory and must not be treated as a final
recruitment decision.


---

# 18. PLACEMENT CHATBOT

The Placement Chatbot provides contextual placement assistance.

It may answer questions about:

- Placement opportunities.
- Eligibility.
- Job requirements.
- Preparation.
- Resume guidance.
- Interview preparation.
- Platform usage.

Possible architecture:

User
 ↓
Chatbot
 ↓
Platform Context / Knowledge Base / RAG
 ↓
LLM
 ↓
Response


Important:

The chatbot must not invent official placement information.

If official information is unavailable, it should clearly indicate that
information is unavailable rather than hallucinating.


---

# 19. NOTIFICATION SERVICE

The notification system can notify students about:

- New placement opportunities.
- Application deadlines.
- Assessments.
- Interviews.
- Relevant placement events.

Possible technologies:

- Backend scheduler.
- Email.
- Push notifications.


---

# 20. PLACEMENT ANALYTICS

## Student Analytics

Can include:

- Placement readiness.
- Skill gaps.
- Preparation performance.
- Assessment performance.
- Interview performance.
- Resume quality indicators.

## Institutional Analytics

T&P administrators may view:

- Placement activity.
- Applications.
- Recruitment progress.
- Skill demand.
- Student readiness.
- Skill-gap trends.

Analytics must respect authorization and student privacy.


---

# 21. PLACEMENT READINESS INDEX

PLACIVO can combine multiple preparation signals.

Possible components:

Technical Skills
+
DSA
+
CS Fundamentals
+
Resume
+
Communication
+
Mock Interview
        ↓
Placement Readiness


The readiness score is advisory.

It must NOT be treated as an official recruitment decision.


---

# 22. TALENT PROFILE LAYER

The platform may maintain information such as:

- Projects.
- Certifications.
- GitHub.
- Hackathons.
- Technical achievements.

This layer can support future talent-intelligence capabilities.


---

# 23. ADVANCED VERIFICATION LAYER

This is a future/advanced module.

Possible capabilities:

- Achievement verification.
- Project authenticity checks.
- Document analysis.
- Similarity detection.

Do not implement this module unless explicitly requested.


---

# 24. AI SYSTEM PRINCIPLES

AI is an assistant to PLACIVO's business workflows.

AI MAY be used for:

- Job description analysis.
- Requirement extraction.
- Semantic skill matching.
- Skill-gap analysis.
- Resume generation.
- Resume optimization.
- Question generation.
- Mock interview generation.
- Interview feedback.
- Chatbot responses.
- Preparation recommendations.

AI MUST NOT:

- Invent student information.
- Invent company requirements.
- Invent certifications.
- Invent projects.
- Invent experience.
- Make irreversible recruitment decisions.
- Override official T&P decisions.
- Expose private student information.
- Use unauthorized sensitive information.
- Pretend uncertain information is verified.


---

# 25. HUMAN-IN-THE-LOOP PRINCIPLE

PLACIVO is a decision-support platform.

The official recruitment authority remains with:

T&P Cell
+
Authorized College/Company Recruitment Process


AI output assists humans.

AI does not replace official recruitment decisions.

T&P administrators should be able to review and override AI-generated
eligibility information when necessary.


---

# 26. EXPLAINABILITY PRINCIPLE

AI-assisted decisions should be understandable.

For eligibility:

Requirement
    ↓
Student Data
    ↓
Evaluation
    ↓
Result
    ↓
Explanation


Students should be able to understand why a requirement is:

- Satisfied.
- Partially satisfied.
- Not satisfied.


---

# 27. SECURITY & PRIVACY

PLACIVO handles student and placement information.

Security requirements include:

- Role-based access control.
- Secure authentication.
- Secure password/token handling.
- Minimal data collection.
- Secure database storage.
- Appropriate encryption.
- Protected student information.
- Controlled resume access.
- Controlled interview data access.
- Appropriate data retention/deletion.
- Consent where required.
- Secure API communication.
- No secrets committed to source control.

NEVER expose:

- API keys.
- Database credentials.
- JWT secrets.
- Cloud credentials.
- Email passwords.
- Other private credentials.

Use environment variables for secrets.


---

# 28. TECHNOLOGY DIRECTION

The SRS proposes:

## Frontend

- React.js / Next.js
- Tailwind CSS

## Backend

- Node.js
- Express.js

## AI Services

- Python
- FastAPI
- LLM APIs
- Python NLP libraries
- scikit-learn where required

## Database

- MongoDB or PostgreSQL

## Authentication

- JWT
- OAuth where required
- Role-Based Access Control

## Resume Processing

- PDF/DOCX parsing
- Structured extraction
- NLP/LLM

## AI Interview

- LLM
- Speech-to-text
- Optional text-to-speech

## Deployment

- Vercel
- Render
- AWS where required

## Development

- VS Code
- Git
- GitHub
- Postman


---

# 29. HIGH-LEVEL ARCHITECTURE

PLACIVO follows a modular architecture:

Student Portal
        │
        │
T&P Admin Portal
        │
        ▼
Frontend
        │
        ▼
Backend / REST API
        │
        ├── Authentication
        ├── Users / Profiles
        ├── Companies
        ├── Jobs
        ├── Applications
        ├── Assessments
        ├── Interviews
        ├── Notifications
        └── Analytics
        │
        ▼
Database

AI Services operate alongside the core backend:

Backend
   │
   ├── JD Analyzer
   ├── Eligibility AI Assistance
   ├── Skill Gap Analyzer
   ├── Resume AI
   ├── Mock Interview AI
   └── Chatbot / RAG


IMPORTANT:

Deterministic business rules and AI-generated outputs should remain
conceptually separated.

For example:

Hard Eligibility Rules
        ↓
Deterministic Rule Engine

Semantic Skill Matching
        ↓
AI/NLP Assistance


---

# 30. CORE DATA RELATIONSHIPS

Conceptually:

User
 │
 └── Student Profile
       │
       ├── Skills
       ├── Projects
       ├── Certifications
       └── Achievements

Company
 │
 └── Job
      │
      ├── Job Description
      ├── Eligibility Criteria
      ├── Required Skills
      ├── Selection Process
      └── Application Details

Job
 ↓
JD Analysis
 ↓
Eligibility
 ↓
Skill Gap
 ↓
Resume
 ↓
Preparation
 ↓
Assessment
 ↓
Mock Interview
 ↓
Readiness
 ↓
Application
 ↓
Analytics


---

# 31. DEVELOPMENT PRINCIPLES

When modifying PLACIVO:

1. Preserve the existing architecture.
2. Do not unnecessarily rewrite working modules.
3. Reuse existing components and services where appropriate.
4. Follow the SRS for functional requirements.
5. Keep modules separated.
6. Keep AI services separated from deterministic business logic.
7. Protect user data.
8. Keep APIs consistent.
9. Avoid unnecessary dependencies.
10. Avoid breaking existing functionality.
11. Make changes modular and testable.
12. Do not invent requirements.
13. Do not implement future-scope features unless requested.
14. Do not hardcode secrets.
15. Verify changes after implementation.


---

# 32. AI AGENT CONTEXT RULE

This file is the FIRST high-level context file an AI coding agent should
understand when working on PLACIVO.

However:

DO NOT assume that this file contains every detailed requirement.

For detailed requirements, use the project's SRS and relevant documentation.

The agent should NOT unnecessarily load the entire SRS for every task.

Instead:

1. Read PROJECT_OVERVIEW.md.
2. Identify the affected module.
3. Read only the relevant SRS/documentation section.
4. Inspect the existing implementation.
5. Implement the requested change.
6. Verify the change.


---

# 33. TASK ANALYSIS RULE

For every task, first determine:

WHAT is being requested?
        ↓
WHICH MODULE is affected?
        ↓
WHICH FILES are relevant?
        ↓
WHICH REQUIREMENTS apply?
        ↓
WHAT EXISTING CODE must be inspected?
        ↓
WHAT is the smallest correct change?


Example:

Task:
"Fix eligibility calculation."

Relevant context:

PROJECT_OVERVIEW.md
+
Eligibility requirements from SRS
+
Student Profile
+
Job model
+
Eligibility service
+
Eligibility API
+
Relevant frontend component

Do NOT load unrelated modules such as analytics, chatbot, or notifications
unless the task requires them.


---

# 34. EXISTING CODE MUST BE INSPECTED FIRST

Before implementing a feature or fixing a bug:

1. Locate the existing implementation.
2. Understand the current architecture.
3. Inspect related models.
4. Inspect related API routes.
5. Inspect controllers/services.
6. Inspect frontend consumers.
7. Inspect existing tests if available.
8. Then make the required change.

Never assume the project is empty or that a module should be recreated.


---

# 35. MINIMAL CHANGE PRINCIPLE

When solving a task:

- Modify only what is necessary.
- Avoid unrelated refactoring.
- Avoid rewriting working modules.
- Avoid changing APIs unnecessarily.
- Avoid changing database schemas unnecessarily.
- Preserve existing behavior unless the task explicitly changes it.

If a larger architectural change is necessary, explain why before performing it.


---

# 36. TRUTHFULNESS RULE

The system must maintain trustworthy information.

AI-generated content must be based on available data.

NEVER fabricate:

- Student achievements.
- Student skills.
- Student experience.
- Company requirements.
- Job information.
- Placement deadlines.
- Certifications.
- Interview results.
- Application status.

When information is unavailable:

State that it is unavailable.

Do not guess official placement information.


---

# 37. FUTURE SCOPE

Potential future capabilities include:

- Direct recruiter access.
- Skill-based candidate discovery.
- Cross-college talent discovery.
- Verified GitHub integration.
- Hackathon/open-source achievement integration.
- Certificate/project authenticity verification.
- AI assessment proctoring.
- Predictive placement analytics.
- Skill-demand forecasting.
- Salary/career-path recommendations.
- Multi-agent AI architecture.
- Campus skill heatmaps.
- Institutional training recommendations.

These are FUTURE SCOPE.

Do not implement them unless explicitly requested.


---

# 38. PROJECT BOUNDARIES

PLACIVO is primarily:

Campus Placement
+
Career Preparation
+
AI-Assisted Decision Support


PLACIVO is NOT initially intended to:

- Replace human recruitment decisions.
- Become a general job portal.
- Perform autonomous hiring.
- Make final candidate selection.
- Perform uncontrolled autonomous recruitment.
- Provide salary prediction as a core MVP feature.
- Perform cross-college recruitment as an MVP feature.
- Implement advanced fraud detection as an MVP feature.


---

# 39. QUICK AI CONTEXT

If an AI agent only needs the shortest possible understanding of PLACIVO:

PLACIVO is an AI-powered campus placement and career preparation platform.

T&P administrators publish verified company opportunities.

Students maintain their profiles.

For each job:

Job Description
→ Requirements
→ Eligibility
→ Skill Gap
→ ATS Resume
→ Preparation
→ DSA/OA
→ CS Fundamentals
→ Mock Interview
→ Feedback
→ Placement Readiness
→ Application
→ Analytics


Core principles:

1. AI assists; humans retain final authority.
2. Hard eligibility rules should be deterministic.
3. AI decisions should be explainable.
4. Student data must remain protected.
5. AI must not fabricate information.
6. Existing architecture must be preserved.
7. Only relevant project context should be loaded for a task.
8. Future-scope functionality should not be implemented unless requested.


---

# 40. SOURCE OF TRUTH

Detailed functional and non-functional requirements are maintained in:

agents/PLACIVO_SRS_Report.md

This PROJECT_OVERVIEW.md is the concise project-context layer.

Use the SRS when detailed requirements are needed.

Do not replace detailed SRS requirements with assumptions.


---

# END OF PLACIVO PROJECT OVERVIEW
