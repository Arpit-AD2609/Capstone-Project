# SOFTWARE REQUIREMENTS SPECIFICATION (SRS)

## PLACIVO --- AI-POWERED CAMPUS PLACEMENT INTELLIGENCE & CAREER PREPARATION PLATFORM

**Document Version:** 1.0\
**Document Type:** Software Requirements Specification\
**Academic Year:** 2026--2027\
**Department:** Computer Science and Business Systems (CSBS)\
**Project Category:** AI-Powered Talent Intelligence, Campus Placement &
Career Preparation Ecosystem\
**Primary Users:** Students, Training & Placement (T&P) Cell /
Administrators\
**Status:** Baseline SRS for phased implementation

------------------------------------------------------------------------

# Document Control

  -----------------------------------------------------------------------
  Item                                Details
  ----------------------------------- -----------------------------------
  Project Name                        PLACIVO

  Full Project Name                   AI-Powered Campus Placement
                                      Intelligence & Career Preparation
                                      Platform

  Document                            Software Requirements Specification

  Version                             1.0

  Academic Year                       2026--2027

  Department                          Computer Science and Business
                                      Systems

  Institution                         College/Institute --- proposed
                                      collaboration with Training &
                                      Placement Cell

  Project Type                        Web-based intelligent campus
                                      placement and career preparation
                                      platform

  Primary Interface                   Student Portal

  Administrative Interface            T&P Cell / Admin Portal

  AI Layer                            LLM/NLP-based services with
                                      deterministic rules where required

  Development Approach                Modular, incremental, test-driven
                                      and integration-oriented
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 1. Introduction

## 1.1 Purpose

This Software Requirements Specification defines the complete
functional, non-functional, technical, security, data, AI, integration
and operational requirements for **PLACIVO**.

PLACIVO is designed as a centralized campus placement intelligence and
career preparation ecosystem. It connects:

-   Student career profiles
-   Academic information
-   Skills and technical evidence
-   Resumes
-   Projects
-   Certifications
-   GitHub and coding-platform profiles
-   Official company opportunities
-   Training & Placement Cell workflows
-   Job-description analysis
-   Eligibility verification
-   ATS resume optimization
-   Skill-gap analysis
-   DSA and Online Assessment preparation
-   Computer Science fundamentals preparation
-   AI mock interviews
-   Placement-support chatbot
-   Notifications
-   Placement-readiness analytics
-   Institutional placement analytics

The system is intended to reduce fragmented placement communication,
reduce manual eligibility checking, provide personalized preparation,
and give the T&P Cell structured data for placement management.

The source project proposal identifies the same core objective:
centralizing verified placement opportunities and connecting them with
eligibility analysis, resume optimization, preparation, mock interviews,
chatbot support and analytics.

------------------------------------------------------------------------

## 1.2 Product Vision

PLACIVO should not behave as only a job portal.

It should operate as a **continuous placement intelligence loop**:

``` text
Student Profile
      ↓
Verified Company Opportunity
      ↓
Job Description Analysis
      ↓
Eligibility Analysis
      ↓
Skill Gap Analysis
      ↓
Job-Specific Resume
      ↓
Personalized Preparation
      ↓
DSA / OA / CS Fundamentals
      ↓
AI Mock Interview
      ↓
Readiness Assessment
      ↓
Application / Placement Process
      ↓
Analytics & Feedback
      ↓
Improved Student Profile
```

The key differentiator is the connection between the official college
placement workflow and personalized student preparation.

------------------------------------------------------------------------

## 1.3 Background

Campus recruitment information is frequently distributed through
multiple channels such as:

-   WhatsApp groups
-   College notices
-   Emails
-   Faculty announcements
-   Spreadsheets
-   Separate job portals
-   Informal student communication

This can cause:

-   Missed opportunities
-   Duplicate information
-   Confusion about eligibility
-   Manual comparison of student qualifications
-   Lack of personalized preparation
-   Poor visibility into placement readiness
-   Limited institutional analytics

PLACIVO addresses these problems through a centralized platform managed
by authorized T&P personnel.

------------------------------------------------------------------------

## 1.4 Problem Statement

Engineering students must monitor multiple placement announcements while
simultaneously preparing resumes, coding skills, technical subjects and
interviews.

At the same time, Training & Placement Cells need to:

-   Publish verified opportunities
-   Maintain company information
-   Define eligibility
-   Identify eligible students
-   Communicate deadlines
-   Track applications
-   Monitor recruitment drives
-   Analyze skill gaps
-   Evaluate placement readiness

Traditional workflows are fragmented and heavily dependent on manual
work.

PLACIVO aims to provide a unified platform that combines official
placement information, student talent profiles and AI-assisted
preparation.

------------------------------------------------------------------------

## 1.5 Objectives

### Primary Objectives

1.  Provide a centralized student dashboard for official placement
    opportunities.
2.  Provide a T&P Cell dashboard for company and job management.
3.  Maintain structured student talent profiles.
4.  Provide resume-first student profile onboarding.
5.  Extract initial student information from uploaded resumes.
6.  Allow students to review and manually complete missing information.
7.  Maintain academic records, grades and CGPA.
8.  Maintain technical skills and evidence.
9.  Support GitHub, LinkedIn and coding-platform profile information.
10. Analyze job descriptions.
11. Compare job requirements with student profiles.
12. Provide explainable eligibility results.
13. Generate job-specific ATS-friendly resumes.
14. Identify skill gaps.
15. Generate company/job-specific preparation plans.
16. Provide DSA and online assessment preparation.
17. Provide CS fundamentals MCQ preparation.
18. Provide AI-powered mock interviews.
19. Provide actionable interview feedback.
20. Provide placement-related chatbot assistance.
21. Provide notifications and reminders.
22. Calculate student placement-readiness indicators.
23. Provide T&P-level placement and skill-demand analytics.
24. Preserve human authority over official recruitment decisions.

------------------------------------------------------------------------

# 2. Scope

## 2.1 In-Scope

The platform includes:

### Student Side

-   Student onboarding
-   Resume upload
-   Resume parsing/extraction
-   Profile review
-   Manual profile completion
-   Academic records
-   Semester-wise grades
-   CGPA
-   Skills
-   Projects
-   Experience
-   Certifications
-   Hackathons
-   Open-source contributions
-   Achievements
-   GitHub profile
-   LinkedIn profile
-   LeetCode profile
-   CodeChef profile
-   HackerRank profile
-   Other coding/platform links
-   Resume version management
-   Student dashboard
-   Placement feed
-   Eligibility status
-   Job analysis
-   Skill-gap analysis
-   Job-specific resume generation
-   Preparation roadmap
-   DSA/OA practice
-   CS fundamentals MCQs
-   AI mock interviews
-   Placement chatbot
-   Notifications
-   Student analytics

### T&P / Admin Side

-   Admin authentication
-   Student management
-   Company management
-   Job creation
-   Job editing
-   Job publishing
-   Eligibility criteria
-   Verification of job information
-   Placement drive management
-   Application monitoring
-   Notification management
-   Student readiness analytics
-   Skill-demand analytics
-   Placement analytics
-   Administrative overrides
-   Audit information

------------------------------------------------------------------------

## 2.2 Out of Scope for Initial Version

The first release will not depend on:

-   Fully autonomous recruitment decisions
-   Autonomous hiring
-   Cross-college recruiter discovery
-   Automated fraud detection
-   Salary prediction
-   Fully autonomous multi-agent recruitment
-   AI-based final selection
-   Uncontrolled scraping of LinkedIn
-   Fake external-platform statistics
-   Automatic certification verification without evidence
-   Automated proctoring as a mandatory feature
-   Replacement of T&P staff

These may be considered future extensions.

------------------------------------------------------------------------

# 3. Stakeholders

## 3.1 Student

The primary end user.

Responsibilities:

-   Maintain profile
-   Upload resume
-   Review extracted information
-   Add missing information
-   Add skills
-   Connect external profiles
-   View opportunities
-   Review eligibility
-   Prepare for jobs
-   Apply to opportunities
-   Practice assessments
-   Take mock interviews
-   View analytics

------------------------------------------------------------------------

## 3.2 T&P Cell Administrator

Authorized institutional user.

Responsibilities:

-   Manage companies
-   Create job opportunities
-   Verify job information
-   Define eligibility
-   Publish opportunities
-   Monitor applications
-   Manage placement drives
-   Send announcements
-   Review analytics
-   Override AI recommendations when official criteria require it

------------------------------------------------------------------------

## 3.3 T&P Root / Super Administrator

Higher-privilege administrative role.

Responsibilities:

-   Manage administrators
-   Manage system configuration
-   Manage institution-level settings
-   Access audit logs
-   Control platform-level settings

------------------------------------------------------------------------

## 3.4 Company / Employer

Company functionality may be introduced through the T&P-managed
workflow.

Potential responsibilities:

-   Provide company information
-   Provide job descriptions
-   Define role requirements
-   Provide selection process information
-   Provide assessment requirements

The initial system may keep company access under T&P administration.

------------------------------------------------------------------------

## 3.5 Project Development Team

Responsible for:

-   System architecture
-   Frontend
-   Backend
-   AI services
-   Database
-   Integrations
-   Testing
-   Deployment
-   Documentation

------------------------------------------------------------------------

# 4. User Roles and Access Control

  -----------------------------------------------------------------------
  Role                                Main Permissions
  ----------------------------------- -----------------------------------
  Student                             Own profile, opportunities,
                                      preparation, applications and
                                      personal analytics

  T&P Admin                           Students, companies, jobs, drives,
                                      announcements and institutional
                                      analytics

  T&P Root                            Full administrative configuration
                                      and oversight

  Company (future/controlled)         Company/job information under
                                      approved workflow
  -----------------------------------------------------------------------

Role-Based Access Control (RBAC) is mandatory.

A student must never be allowed to modify another student's private
profile.

------------------------------------------------------------------------

# 5. Product Architecture

## 5.1 High-Level Architecture

``` text
                         PLACIVO
                            |
          +-----------------+-----------------+
          |                                   |
   Student Portal                      T&P/Admin Portal
          |                                   |
          +-----------------+-----------------+
                            |
                       API Gateway
                            |
        +-------------------+-------------------+
        |                   |                   |
   Core Backend        AI Services       Integration Layer
        |                   |                   |
        |             +-----+------+       +----+----+
        |             |            |       |         |
        |          Resume       Job/AI   GitHub   Other APIs
        |          Parser       Engine
        |
   Database / Storage
        |
 +------+------+------+------+------+------+
 |      |      |      |      |      |      |
Profile Jobs Applications Assessments Analytics Notifications
```

------------------------------------------------------------------------

## 5.2 Recommended Architectural Style

Use modular architecture.

Recommended layers:

``` text
Presentation Layer
        ↓
API / Controller Layer
        ↓
Application / Service Layer
        ↓
Domain / Business Logic Layer
        ↓
Repository / Data Access Layer
        ↓
Database / Object Storage
```

AI services should be separated from core business rules.

------------------------------------------------------------------------

## 5.3 AI Boundary

AI must not directly make irreversible recruitment decisions.

Recommended flow:

``` text
Raw Input
   ↓
Parser / Extractor
   ↓
Structured Data
   ↓
Deterministic Validation
   ↓
AI Interpretation / Recommendation
   ↓
Rule Validation
   ↓
Explainable Result
   ↓
Human Override Where Required
```

Hard eligibility criteria should use deterministic rules wherever
possible.

------------------------------------------------------------------------

# 6. Technology Stack

The project proposal recommends the following technology direction.

## 6.1 Frontend

Recommended:

-   React.js / Next.js
-   TypeScript
-   Tailwind CSS
-   Component-based UI
-   Responsive design

------------------------------------------------------------------------

## 6.2 Backend

Recommended:

-   Node.js
-   Express.js

Python/FastAPI may be used for AI/NLP services where appropriate.

------------------------------------------------------------------------

## 6.3 Database

Supported architectural options:

-   PostgreSQL
-   MongoDB

The final choice must be made consistently before implementation of
persistent modules.

For highly relational placement workflows, PostgreSQL is preferred
unless project constraints justify MongoDB.

------------------------------------------------------------------------

## 6.4 AI / ML

Potential technologies:

-   LLM APIs
-   Python NLP libraries
-   scikit-learn
-   semantic similarity
-   structured prompting
-   rule engines

The system should avoid unnecessary model training when API-based
services are sufficient.

------------------------------------------------------------------------

## 6.5 Authentication

Recommended:

-   JWT
-   OAuth where required
-   RBAC
-   Secure password hashing
-   Refresh-token/session strategy as appropriate

------------------------------------------------------------------------

## 6.6 Resume Processing

Support:

-   PDF
-   DOCX

Pipeline:

``` text
Upload
 ↓
File Validation
 ↓
Secure Storage
 ↓
Text Extraction
 ↓
Resume Parsing
 ↓
Structured Data Extraction
 ↓
Validation
 ↓
Student Review
 ↓
Profile Persistence
```

------------------------------------------------------------------------

## 6.7 Integrations

Potential integrations:

-   GitHub API
-   LLM API
-   Email APIs
-   Notification APIs
-   External coding platforms where official/legitimate integration is
    available

The platform must not scrape services in violation of their policies.

------------------------------------------------------------------------

# 7. Major Functional Modules

## Module M01 --- Authentication & Authorization

### Features

-   Student login
-   Admin login
-   Role detection
-   Session/token management
-   Password management
-   Account recovery
-   Authorization middleware

### Security

-   Password hashing
-   Secure cookies/tokens where applicable
-   Rate limiting
-   Account lockout/risk controls
-   RBAC

------------------------------------------------------------------------

# 8. Module M02 --- Student Resume-First Onboarding

This module is the first student-facing onboarding experience.

## Required Flow

``` text
New Student
   ↓
Welcome
   ↓
Upload Resume
   ↓
Resume Processing
   ↓
Extract Information
   ↓
Review Extracted Information
   ↓
Edit / Confirm
   ↓
Add Missing Skills
   ↓
Add External Links
   ↓
Complete Academic Information
   ↓
Profile Completion
   ↓
Student Dashboard
```

## Resume Upload

The student uploads their latest resume.

Supported:

-   PDF
-   DOCX

The system validates:

-   extension
-   MIME type
-   size
-   corruption
-   malicious content where applicable

------------------------------------------------------------------------

## Resume Extraction

Extract only information actually found.

Potential fields:

### Personal

-   name
-   email
-   phone
-   location
-   portfolio

### Education

-   institution
-   degree
-   branch
-   university
-   graduation year
-   CGPA
-   percentages
-   academic history

### Skills

-   languages
-   frameworks
-   databases
-   cloud
-   tools
-   AI/ML
-   CS fundamentals

### Projects

-   name
-   description
-   technologies
-   GitHub
-   demo

### Experience

-   organization
-   role
-   duration
-   description

### Certifications

-   name
-   issuer
-   date
-   credential

### Achievements

-   awards
-   hackathons
-   rankings

### Links

-   GitHub
-   LinkedIn
-   coding platforms
-   portfolio

------------------------------------------------------------------------

# 9. Module M03 --- Student Talent Profile

The Student Talent Profile is the central data foundation of PLACIVO.

## 9.1 Personal Information

-   Full name
-   Profile photo
-   Email
-   Phone
-   Location
-   Portfolio
-   Professional summary

Sensitive fields should only be collected when required.

------------------------------------------------------------------------

## 9.2 Academic Information

Support:

-   College
-   University
-   Degree
-   Branch
-   Graduation year
-   Current year
-   Current semester
-   Current CGPA
-   Semester-wise CGPA
-   10th result where required
-   12th result where required
-   Diploma where applicable
-   Active backlogs
-   Historical backlogs

Grades should remain student/institution-provided information until
verification is available.

------------------------------------------------------------------------

## 9.3 Skills

Support categories:

-   Programming Languages
-   Frameworks
-   Libraries
-   Databases
-   Cloud
-   DevOps
-   AI/ML
-   Core CS
-   Tools
-   Other Technical Skills

Each skill may contain:

-   name
-   category
-   proficiency
-   experience
-   source/evidence
-   verification state

------------------------------------------------------------------------

## 9.4 Projects

Each project:

-   project name
-   description
-   technologies
-   role
-   start date
-   end date
-   GitHub URL
-   demo URL
-   achievements
-   project type

------------------------------------------------------------------------

## 9.5 Experience

Support:

-   Internship
-   Employment
-   Freelance
-   Research
-   Volunteering
-   Leadership

Fields:

-   organization
-   role
-   duration
-   description
-   technologies
-   achievements

------------------------------------------------------------------------

## 9.6 Certifications

Fields:

-   certification
-   issuer
-   issue date
-   expiry
-   credential ID
-   credential URL
-   uploaded document
-   verification state

States:

``` text
UNVERIFIED
PENDING
VERIFIED
REJECTED
EXPIRED
```

Uploaded certificates must not automatically become verified.

------------------------------------------------------------------------

## 9.7 Hackathons

Fields:

-   hackathon name
-   organizer
-   date
-   position
-   team
-   project
-   technologies
-   certificate
-   GitHub
-   demo

------------------------------------------------------------------------

## 9.8 Open Source

Fields:

-   organization
-   repository
-   PR
-   issue
-   contribution type
-   contribution description
-   date
-   verification

------------------------------------------------------------------------

## 9.9 Achievements

Support:

-   awards
-   rankings
-   competitions
-   academic achievements
-   technical achievements
-   other recognized achievements

------------------------------------------------------------------------

# 10. Module M04 --- External Profile Layer

The external profile layer maintains links and, where
legally/technically supported, synchronized statistics.

## Platforms

Minimum UI support:

-   GitHub
-   LinkedIn
-   LeetCode
-   CodeChef
-   HackerRank

Extensible support:

-   Codeforces
-   Kaggle
-   HackerEarth
-   Portfolio
-   Personal website
-   Other coding platforms

------------------------------------------------------------------------

## External Profile States

``` text
NOT_CONNECTED
ADDED_MANUALLY
CONNECTED
PENDING_SYNC
SYNCED
VERIFIED
ERROR
```

------------------------------------------------------------------------

## GitHub

Potential data:

-   username
-   repositories
-   public repositories
-   contribution activity
-   languages
-   stars
-   forks
-   notable projects

Only display data actually obtained.

------------------------------------------------------------------------

## LinkedIn

Store:

-   profile URL
-   connection state
-   synchronization metadata if a permitted integration exists

Do not scrape LinkedIn.

------------------------------------------------------------------------

## Coding Platforms

Potential data:

### LeetCode

-   username
-   solved problems
-   easy
-   medium
-   hard
-   rating
-   streak
-   contests

### CodeChef

-   username
-   rating
-   stars
-   contests
-   problems solved

### HackerRank

-   username
-   badges
-   certifications
-   problem activity

The system must never fabricate these values.

------------------------------------------------------------------------

# 11. Module M05 --- Profile Completion

Calculate profile completion dynamically.

Possible sections:

-   Resume
-   Personal Information
-   Academic Information
-   Skills
-   Projects
-   Experience
-   GitHub
-   LinkedIn
-   Coding Profiles
-   Certifications
-   Hackathons
-   Open Source
-   Achievements

Example:

``` text
Profile Completion
████████████████░░░░ 80%
```

The percentage must be generated from actual completion state.

------------------------------------------------------------------------

# 12. Module M06 --- Student Dashboard

The dashboard provides a high-level view of the student's placement
profile.

## Dashboard Sections

### Profile Header

-   profile image
-   name
-   college
-   branch
-   graduation year
-   completion percentage

### Academic Snapshot

-   CGPA
-   latest semester
-   academic trend
-   backlogs

### Professional Profiles

-   GitHub
-   LinkedIn
-   LeetCode
-   CodeChef
-   HackerRank

### Skills

-   top skills
-   categories
-   proficiency

### Projects

-   recent projects
-   project count

### Certifications

-   total
-   verified
-   recent

### Hackathons

-   count
-   achievements
-   best position

### Open Source

-   contributions
-   repositories
-   PRs

### Resume

-   current resume
-   previous versions

### Placement Feed

-   new jobs
-   deadlines
-   eligibility
-   preparation status

### Preparation

-   current roadmap
-   DSA progress
-   OA progress
-   CS fundamentals progress
-   mock interview results

------------------------------------------------------------------------

# 13. Module M07 --- Company Management

T&P administrators can:

-   create company
-   edit company
-   deactivate company
-   maintain company information
-   manage company contacts
-   maintain industry/category
-   associate jobs with company

Company records should support versioning/auditing where appropriate.

------------------------------------------------------------------------

# 14. Module M08 --- Job / Placement Opportunity Management

T&P administrators can create verified opportunities.

## Job Fields

-   company
-   job title
-   job type
-   location
-   package/CTC where approved
-   job description
-   required branch
-   minimum CGPA
-   backlog restrictions
-   graduation year
-   required skills
-   required certifications
-   experience requirements
-   assessment type
-   selection rounds
-   application link
-   application deadline
-   drive date
-   interview date
-   additional instructions

------------------------------------------------------------------------

## Job States

``` text
DRAFT
UNDER_REVIEW
VERIFIED
PUBLISHED
CLOSED
CANCELLED
ARCHIVED
```

Only verified/published jobs should appear as official opportunities.

------------------------------------------------------------------------

# 15. Module M09 --- Job Description Analyzer

The AI job-description analyzer processes job descriptions.

## Extract

-   role
-   responsibilities
-   required skills
-   preferred skills
-   education
-   degree
-   branch
-   CGPA
-   certifications
-   experience
-   assessment requirements
-   keywords
-   selection rounds

Output must be structured.

Example:

``` json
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

AI extraction must be validated before being used for hard eligibility
decisions.

------------------------------------------------------------------------

# 16. Module M10 --- AI Eligibility Engine

The eligibility engine compares:

``` text
Student Profile
        +
Job Requirements
        ↓
Eligibility Engine
        ↓
Eligible / Conditionally Eligible / Not Eligible
```

## Hard Criteria

Prefer deterministic rules for:

-   CGPA
-   branch
-   graduation year
-   backlog
-   required academic qualification

## Soft Criteria

AI/NLP may assist with:

-   skill similarity
-   experience relevance
-   project relevance
-   semantic skill matching

------------------------------------------------------------------------

## Explainability

The result must show:

### Eligible

-   CGPA requirement satisfied
-   Branch requirement satisfied
-   Graduation year satisfied
-   Required skill coverage

### Not Eligible

-   CGPA below requirement
-   Branch not accepted
-   Backlog restriction not satisfied

### Conditional

-   Information missing
-   Verification pending
-   External profile not synchronized

AI eligibility is advisory and must not replace official recruitment
decisions.

------------------------------------------------------------------------

# 17. Module M11 --- Job-Specific ATS Resume Builder

The resume module should generate an ATS-oriented resume for a selected
opportunity.

## Input

-   student profile
-   selected job
-   analyzed job requirements
-   existing resume/profile data

## Processing

``` text
Student Profile
      +
Job Description
      ↓
Relevant Information Selection
      ↓
Keyword Alignment
      ↓
Resume Generation
      ↓
ATS Validation
      ↓
Student Review
      ↓
Export
```

The system should not fabricate:

-   projects
-   skills
-   experience
-   achievements
-   certifications

It may reword/reorganize genuine information.

------------------------------------------------------------------------

# 18. Module M12 --- Skill Gap Analyzer

Compare:

``` text
Required Skills
       vs
Student Skills
```

Output:

-   matched skills
-   partially matched skills
-   missing skills
-   weak areas
-   recommended preparation

Example:

``` text
Job Requirements

✓ Java
✓ SQL
✓ Git

⚠ Spring Boot
✗ Docker
✗ System Design
```

The module should produce a prioritized preparation plan.

------------------------------------------------------------------------

# 19. Module M13 --- Personalized Preparation Roadmap

For each selected opportunity:

``` text
Job
 ↓
Requirements
 ↓
Student Gap
 ↓
Preparation Plan
```

Roadmap may include:

-   DSA topics
-   coding problems
-   aptitude
-   OA practice
-   CS fundamentals
-   interview topics
-   project revision
-   behavioral preparation

Prioritize according to job requirements and student's current
performance.

------------------------------------------------------------------------

# 20. Module M14 --- DSA / Online Assessment Practice

Provide:

-   coding questions
-   DSA questions
-   aptitude
-   company-style assessment
-   timed tests
-   topic filters
-   difficulty
-   performance tracking

Potential topics:

-   Arrays
-   Strings
-   Linked Lists
-   Stacks
-   Queues
-   Trees
-   Graphs
-   DP
-   Greedy
-   Searching
-   Sorting
-   Hashing
-   Recursion
-   Backtracking

Track:

-   attempted
-   solved
-   failed
-   time
-   score
-   difficulty
-   topic
-   accuracy

------------------------------------------------------------------------

# 21. Module M15 --- CS Fundamentals MCQ

Support:

-   DBMS
-   Operating Systems
-   Computer Networks
-   OOP
-   Software Engineering
-   Computer Architecture
-   SQL
-   Data Structures
-   Algorithms

Features:

-   topic-wise practice
-   difficulty
-   timed quiz
-   adaptive practice
-   explanations
-   score
-   accuracy
-   weak-topic detection

------------------------------------------------------------------------

# 22. Module M16 --- AI Mock Interview

The system should conduct job-specific interviews.

Interview categories:

-   Technical
-   Behavioral
-   HR
-   Role-specific

Potential flow:

``` text
Selected Job
     ↓
Job Requirements
     ↓
Student Profile
     ↓
Interview Question Generation
     ↓
Student Response
     ↓
Speech-to-Text if voice mode
     ↓
AI Evaluation
     ↓
Structured Feedback
```

------------------------------------------------------------------------

## Evaluation Dimensions

-   Technical knowledge
-   Problem solving
-   Communication
-   Confidence indicators
-   Relevance
-   Completeness
-   Clarity
-   Job alignment

Use structured rubrics.

AI feedback must be disclosed as AI-generated.

------------------------------------------------------------------------

# 23. Module M17 --- Placement Chatbot

The chatbot provides placement-related support.

Potential questions:

-   Am I eligible?
-   What companies are currently open?
-   What skills do I need?
-   How should I prepare?
-   What is the deadline?
-   What topics should I study?
-   What is missing from my profile?
-   How can I improve my resume?

The chatbot should use trusted platform data through
retrieval/knowledge-base mechanisms.

It must not invent official deadlines or eligibility information.

------------------------------------------------------------------------

# 24. Module M18 --- Notifications

Notifications include:

-   new job
-   deadline reminder
-   assessment
-   interview
-   application status
-   profile completion
-   preparation reminders
-   certification status
-   admin announcements

Channels may include:

-   in-app
-   email
-   push notifications where supported

------------------------------------------------------------------------

# 25. Module M19 --- Applications & Placement Tracking

Students can:

-   view opportunities
-   apply through official links or approved internal workflow
-   mark application status where permitted
-   track stages

Possible states:

``` text
VIEWED
ELIGIBLE
APPLIED
ASSESSMENT
SHORTLISTED
INTERVIEW
SELECTED
REJECTED
WITHDRAWN
```

Official selection remains under authorized recruitment processes.

------------------------------------------------------------------------

# 26. Module M20 --- Placement Readiness Index

Create a composite readiness indicator.

Potential signals:

-   academic eligibility
-   coding performance
-   DSA completion
-   OA performance
-   CS fundamentals
-   resume quality
-   skill coverage
-   mock interview performance
-   profile completeness
-   relevant projects
-   verified achievements

The exact formula must be documented and validated.

The score should be advisory, not a guarantee of placement.

------------------------------------------------------------------------

# 27. Module M21 --- Student Analytics

Student analytics may include:

-   profile completion
-   CGPA trend
-   coding progress
-   skill progress
-   assessment accuracy
-   DSA performance
-   mock interview performance
-   applications
-   eligibility ratio
-   preparation progress
-   readiness trend

------------------------------------------------------------------------

# 28. Module M22 --- T&P Analytics

T&P dashboard analytics:

-   total students
-   active students
-   eligible students
-   applications
-   selected students
-   company-wise placement
-   branch-wise placement
-   CGPA distribution
-   skill demand
-   skill gaps
-   preparation readiness
-   assessment performance
-   placement trends

------------------------------------------------------------------------

# 29. Module M23 --- Verification Layer

Verification should distinguish:

``` text
Student Provided
      ↓
Document Uploaded
      ↓
Pending Verification
      ↓
Verified / Rejected
```

Future verification may include:

-   certificates
-   projects
-   GitHub
-   hackathons
-   open-source contributions

The initial implementation should avoid claiming verification unless a
legitimate verification process exists.

------------------------------------------------------------------------

# 30. Module M24 --- Audit & Activity Logging

Record important administrative/security actions:

-   login
-   profile changes
-   job creation
-   job publication
-   job modification
-   eligibility override
-   verification
-   admin actions
-   notification events

Audit logs should be protected from unauthorized modification.

------------------------------------------------------------------------

# 31. Functional Requirements

## FR-001 Authentication

The system shall authenticate users before protected resources are
accessed.

## FR-002 Authorization

The system shall enforce role-based access control.

## FR-003 Resume Upload

The system shall allow students to upload supported resumes.

## FR-004 Resume Parsing

The system shall extract structured information from supported resumes.

## FR-005 Resume Review

The system shall allow students to review extracted information before
it becomes trusted profile data.

## FR-006 Manual Profile Completion

The system shall allow students to add information not found in their
resume.

## FR-007 Academic Records

The system shall store academic information and semester-wise records.

## FR-008 Skills

The system shall allow students to add, edit and remove skills.

## FR-009 Projects

The system shall allow students to manage projects.

## FR-010 Experience

The system shall allow students to manage internships and experience.

## FR-011 Certifications

The system shall allow certificate upload and metadata management.

## FR-012 External Profiles

The system shall allow students to add professional and coding-platform
links.

## FR-013 Profile Completion

The system shall calculate profile completion dynamically.

## FR-014 Student Dashboard

The system shall provide a centralized student dashboard.

## FR-015 Company Management

Authorized T&P users shall manage companies.

## FR-016 Job Management

Authorized T&P users shall create and publish placement opportunities.

## FR-017 Job Verification

Official jobs shall have a verification state.

## FR-018 Job Analysis

The AI layer shall analyze job descriptions.

## FR-019 Eligibility

The system shall compare student data with job criteria.

## FR-020 Eligibility Explanation

The system shall provide reasons for eligibility results.

## FR-021 ATS Resume

The system shall generate job-specific resumes using existing student
data.

## FR-022 Skill Gap

The system shall identify missing or weak skills.

## FR-023 Preparation

The system shall recommend job-specific preparation.

## FR-024 DSA/OA

The system shall provide coding and assessment practice.

## FR-025 CS MCQ

The system shall provide core-CS practice.

## FR-026 Mock Interview

The system shall provide AI-assisted mock interviews.

## FR-027 Interview Feedback

The system shall provide structured feedback.

## FR-028 Chatbot

The system shall provide placement-related conversational assistance.

## FR-029 Notifications

The system shall notify students about important placement events.

## FR-030 Applications

The system shall track application progress where supported.

## FR-031 Analytics

The system shall provide student and institutional analytics.

## FR-032 Audit

The system shall record important administrative actions.

------------------------------------------------------------------------

# 32. Non-Functional Requirements

## NFR-001 Performance

Standard dashboard/API operations should target an average response time
of **5 seconds or less** under expected load.

## NFR-002 Availability

The production system should target high availability appropriate to the
institution's infrastructure.

## NFR-003 Scalability

The architecture shall support increasing numbers of:

-   students
-   companies
-   jobs
-   assessments
-   AI requests
-   analytics records

without requiring complete architectural redesign.

## NFR-004 Security

The system shall protect:

-   personal information
-   academic data
-   resumes
-   certificates
-   interview data
-   application information
-   credentials

## NFR-005 Privacy

The platform shall collect only information necessary for legitimate
platform functionality.

## NFR-006 Maintainability

Modules shall have clear boundaries and documented interfaces.

## NFR-007 Reliability

Critical operations shall use validation, error handling and
transaction/consistency controls where required.

## NFR-008 Usability

Students should be able to understand:

-   what information is available
-   what is missing
-   what is verified
-   what needs action

## NFR-009 Accessibility

The system should support:

-   keyboard navigation
-   accessible labels
-   focus states
-   readable contrast
-   semantic HTML
-   responsive UI

## NFR-010 Compatibility

The web application should work on modern browsers and responsive
devices.

## NFR-011 AI Transparency

AI-generated results shall be identifiable as AI-generated where
appropriate.

## NFR-012 Explainability

Eligibility recommendations should expose the criteria contributing to
the result.

## NFR-013 Auditability

Important administrative actions should be traceable.

## NFR-014 Data Integrity

Academic, job and application data shall not be silently overwritten.

## NFR-015 Cost Efficiency

AI calls should use:

-   caching
-   rate limiting
-   suitable model selection
-   structured prompts
-   asynchronous processing where appropriate

------------------------------------------------------------------------

# 33. Data Requirements

## Core Entities

``` text
User
StudentProfile
AcademicRecord
SemesterRecord
Skill
StudentSkill
Project
Experience
Certification
Hackathon
Achievement
OpenSourceContribution
Resume
ResumeVersion
ExternalProfile
ExternalProfileStat
Company
Job
JobRequirement
EligibilityResult
Application
Assessment
Question
Submission
Interview
InterviewResponse
InterviewReport
PreparationPlan
SkillGap
Notification
Subscription
AnalyticsEvent
AuditLog
```

------------------------------------------------------------------------

# 34. Data Relationships

``` text
User
  │
  └── StudentProfile
         ├── AcademicRecords
         ├── Skills
         ├── Projects
         ├── Experience
         ├── Certifications
         ├── Hackathons
         ├── Achievements
         ├── OpenSource
         ├── Resumes
         └── ExternalProfiles

Company
  │
  └── Jobs
        ├── Requirements
        ├── Eligibility
        ├── Applications
        └── Preparation Plans

Student + Job
      ↓
Eligibility Result
      ↓
Application
      ↓
Preparation
      ↓
Assessment
      ↓
Mock Interview
      ↓
Analytics
```

------------------------------------------------------------------------

# 35. Data Source Model

PLACIVO must distinguish information sources.

Recommended source types:

``` text
RESUME
STUDENT_ENTERED
EXTERNAL_API
ADMIN_ENTERED
INSTITUTION_VERIFIED
SYSTEM_GENERATED
AI_DERIVED
```

Examples:

``` text
Python
Source: RESUME

GitHub URL
Source: STUDENT_ENTERED

GitHub repositories
Source: EXTERNAL_API

CGPA
Source: STUDENT_ENTERED / INSTITUTION_VERIFIED

Eligibility explanation
Source: AI_DERIVED + RULE_ENGINE
```

This distinction is important for trust and future intelligence
features.

------------------------------------------------------------------------

# 36. Resume Data Lifecycle

``` text
Uploaded
   ↓
Validated
   ↓
Stored
   ↓
Parsed
   ↓
Extracted
   ↓
Reviewed by Student
   ↓
Profile Updated
   ↓
Used by AI Modules
```

The original resume should remain preserved as a source document.

------------------------------------------------------------------------

# 37. Job Data Lifecycle

``` text
Draft
 ↓
Under Review
 ↓
Verified
 ↓
Published
 ↓
Open
 ↓
Closed
 ↓
Archived
```

Only authorized T&P personnel can publish official jobs.

------------------------------------------------------------------------

# 38. AI Requirements

## AI-001 Structured Outputs

AI systems should return structured outputs whenever their result is
consumed by software.

## AI-002 No Fabrication

AI must not invent student credentials, jobs, grades, certificates,
experience or external statistics.

## AI-003 Grounding

Chatbot responses about official placement information should be
grounded in platform data.

## AI-004 Human Oversight

T&P administrators retain authority over official eligibility and
placement decisions.

## AI-005 Explainability

AI eligibility outputs must explain their reasoning.

## AI-006 Consistency

Mock interview evaluation should use structured rubrics.

## AI-007 Privacy

Sensitive student information must not be unnecessarily sent to external
AI providers.

## AI-008 Logging

AI requests/results should be logged only according to privacy and
retention requirements.

------------------------------------------------------------------------

# 39. Security Requirements

## Authentication

-   Secure credential handling
-   Password hashing
-   Session/token expiration
-   Secure recovery

## Authorization

-   RBAC
-   Resource ownership validation
-   Admin authorization
-   T&P override authorization

## File Security

Uploaded files must be:

-   type validated
-   size validated
-   stored securely
-   inaccessible through unauthorized public paths
-   scanned/validated where appropriate

## API Security

Use:

-   input validation
-   authentication middleware
-   authorization middleware
-   rate limiting
-   secure headers
-   request size limits
-   error sanitization

## Database Security

-   least-privilege database credentials
-   encrypted connections
-   backups
-   access control
-   migration management

------------------------------------------------------------------------

# 40. Privacy Requirements

The system should follow privacy-by-design principles.

Student data includes:

-   academic data
-   resumes
-   phone/email
-   external profiles
-   interview responses
-   assessment performance
-   placement applications

The platform shall:

1.  Collect only required data.
2.  Obtain consent for optional integrations.
3.  Secure uploaded files.
4.  Prevent unauthorized student-to-student access.
5.  Explain AI usage.
6.  Define retention/deletion policies.
7.  Allow appropriate profile/document management.
8.  Avoid sensitive attributes in eligibility/ranking unless
    legitimately required.

------------------------------------------------------------------------

# 41. Ethical Requirements

PLACIVO shall not:

-   make final recruitment decisions autonomously
-   secretly rank students using sensitive attributes
-   fabricate credentials
-   claim unverified achievements as verified
-   provide unexplained eligibility decisions
-   expose private student data
-   misrepresent AI-generated feedback as human evaluation

AI recommendations must remain decision-support information.

------------------------------------------------------------------------

# 42. AI Bias and Fairness

Potential risks:

-   biased resume interpretation
-   biased interview evaluation
-   demographic proxies
-   inconsistent language evaluation
-   unfair ranking

Mitigation:

-   avoid sensitive attributes
-   use structured rubrics
-   use deterministic rules for hard criteria
-   validate AI results
-   maintain human oversight
-   audit outputs
-   test representative datasets

------------------------------------------------------------------------

# 43. Notification Requirements

Notification types:

  Type           Example
  -------------- --------------------------
  Job            New company opportunity
  Deadline       Application closing soon
  Assessment     Online test scheduled
  Interview      Interview scheduled
  Profile        Profile incomplete
  Preparation    Recommended preparation
  Verification   Certificate verified
  Admin          T&P announcement

Notification preferences should eventually be configurable.

------------------------------------------------------------------------

# 44. Error Handling

Every module must support:

``` text
Loading
Empty
Success
Error
Unauthorized
Forbidden
Not Found
Validation Error
Conflict
External Service Failure
AI Failure
```

Example:

If GitHub synchronization fails:

``` text
GitHub synchronization failed.

Your profile link is still saved.

[Retry]
```

Do not delete valid student data because an external API fails.

------------------------------------------------------------------------

# 45. External Integration Requirements

External integrations should be implemented using provider abstractions.

Example:

``` text
ExternalProfileProvider
       |
       +-- GitHubProvider
       +-- LinkedInProvider
       +-- LeetCodeProvider
       +-- CodeChefProvider
       +-- HackerRankProvider
```

This prevents external services from becoming tightly coupled to the
core student profile.

------------------------------------------------------------------------

# 46. Dashboard UX Requirements

The dashboard must not be a giant form.

## New Student

``` text
Welcome
  ↓
Resume Upload
  ↓
Resume Analysis
  ↓
Review Profile
  ↓
Add Missing Skills
  ↓
Add External Links
  ↓
Complete Missing Data
  ↓
Dashboard
```

## Returning Student

``` text
Dashboard
  ↓
Profile Overview
  ↓
Opportunities
  ↓
Preparation
  ↓
Analytics
```

The dashboard is an overview; the profile page is the detailed editable
data layer.

------------------------------------------------------------------------

# 47. Placement Opportunity UX

Each job card should clearly show:

-   Company
-   Role
-   Package if available
-   Location
-   Deadline
-   Eligibility
-   Required skills
-   Selection rounds
-   Verification state
-   Application status

Example:

``` text
Software Engineer
ABC Technologies

✓ Eligible

CGPA: 8.0+
Branch: CSE / CSBS / IT
Skills: Java, DSA, SQL
Deadline: 25 Sept

[View Details]
[Prepare]
[Apply]
```

------------------------------------------------------------------------

# 48. Eligibility UX

The student should not see only:

> Eligible

Instead:

``` text
ELIGIBLE

Academic Criteria
✓ CGPA requirement satisfied
✓ Branch requirement satisfied
✓ Graduation year satisfied
✓ Backlog requirement satisfied

Skills
✓ Java
✓ SQL
⚠ Spring Boot

Overall:
Eligible for application

Preparation recommendation:
Improve Spring Boot before technical interview.
```

------------------------------------------------------------------------

# 49. Placement Preparation Loop

For an eligible job:

``` text
View Job
 ↓
Eligibility
 ↓
Skill Gap
 ↓
Resume Optimization
 ↓
Preparation Roadmap
 ↓
DSA/OA
 ↓
CS Fundamentals
 ↓
Mock Interview
 ↓
Readiness
 ↓
Apply
```

This loop is a central product feature.

------------------------------------------------------------------------

# 50. Performance Evaluation Metrics

The project proposal defines the following target metrics:

  Metric                                       Target
  ------------------------------------- -------------
  Eligibility Accuracy                          ≥ 90%
  Eligibility Precision                         ≥ 90%
  Eligibility Recall                            ≥ 90%
  Eligibility F1 Score                          ≥ 90%
  Resume Requirement Match                      ≥ 80%
  Mock Interview Feedback Consistency           ≥ 80%
  Standard Dashboard/API Response         ≤ 5 seconds
  Notification Delivery                         ≥ 95%
  Chatbot Resolution Rate                       ≥ 80%

These are evaluation targets, not guarantees.

------------------------------------------------------------------------

# 51. Testing Strategy

## Unit Testing

Test:

-   validation
-   services
-   rules
-   calculations
-   profile completion
-   eligibility rules
-   skill-gap scoring

## Integration Testing

Test:

-   frontend ↔ API
-   API ↔ database
-   resume processing
-   job analysis
-   external integrations
-   notifications

## End-to-End Testing

Test:

``` text
Student Login
 ↓
Resume Upload
 ↓
Profile Completion
 ↓
Job Discovery
 ↓
Eligibility
 ↓
Preparation
 ↓
Assessment
 ↓
Mock Interview
 ↓
Application
```

## Security Testing

Test:

-   unauthorized access
-   cross-user access
-   privilege escalation
-   malicious files
-   invalid tokens
-   API abuse

## AI Evaluation

Test:

-   extraction accuracy
-   eligibility accuracy
-   resume requirement matching
-   interview consistency
-   chatbot correctness

------------------------------------------------------------------------

# 52. Example Student Acceptance Scenarios

## Scenario 1 --- New Student

Given a new authenticated student,

when the student opens PLACIVO,

then the system should ask them to upload their resume first.

------------------------------------------------------------------------

## Scenario 2 --- Resume Extraction

Given a valid resume,

when processing succeeds,

then extracted information should be shown for review.

------------------------------------------------------------------------

## Scenario 3 --- Missing Information

Given the resume does not contain GitHub,

then PLACIVO should ask the student to manually add GitHub.

------------------------------------------------------------------------

## Scenario 4 --- Manual Skills

Given the resume contains Python,

but the student also knows Docker,

the student should be able to manually add Docker.

------------------------------------------------------------------------

## Scenario 5 --- External Profile

Given the student adds a LeetCode URL,

the system should save the profile link even if live statistics are not
yet available.

------------------------------------------------------------------------

## Scenario 6 --- No Fabrication

If no GitHub API data is available,

the dashboard must not show fake repository counts.

------------------------------------------------------------------------

## Scenario 7 --- Eligibility

If a company requires CGPA \>= 8.0,

and the student's verified CGPA is 8.55,

the academic rule should pass.

------------------------------------------------------------------------

# 53. Deployment Requirements

Recommended deployment architecture:

``` text
Client
  ↓
CDN / Edge
  ↓
Frontend
  ↓
Backend API
  ↓
Database
  ↓
Object Storage

Backend
  ↓
AI Services

Backend
  ↓
Notification Services

Backend
  ↓
External Profile APIs
```

Environment separation:

``` text
Development
Testing
Staging
Production
```

Secrets must not be committed to source control.

------------------------------------------------------------------------

# 54. Configuration Requirements

Environment variables should hold:

-   database credentials
-   JWT secrets
-   AI provider keys
-   email credentials
-   storage credentials
-   external API credentials
-   application URLs
-   environment settings

Use `.env.example` without real secrets.

------------------------------------------------------------------------

# 55. Logging and Monitoring

Monitor:

-   API errors
-   authentication failures
-   AI failures
-   resume processing failures
-   external integration failures
-   notification failures
-   database failures
-   performance metrics

Do not log sensitive information unnecessarily.

------------------------------------------------------------------------

# 56. Backup and Recovery

The production system should support:

-   regular database backups
-   recovery testing
-   document backup strategy
-   disaster recovery procedure
-   retention policy

------------------------------------------------------------------------

# 57. Project Novelty

PLACIVO's primary novelty is the integration of multiple AI-assisted
functions around the official college placement workflow.

Key innovations:

1.  Centralized verified placement feed.
2.  Explainable eligibility checking.
3.  Job-specific ATS resume generation.
4.  Job-description-driven preparation.
5.  Personalized skill-gap analysis.
6.  Company-oriented DSA/OA preparation.
7.  AI mock interviews.
8.  Placement chatbot.
9.  Placement Readiness Index.
10. Institutional skill-demand analytics.
11. Talent Profile Layer.
12. Future verified talent intelligence.

------------------------------------------------------------------------

# 58. Research Gap Addressed

Existing systems generally fall into separate categories:

### Job Portals

Strong job search but not necessarily integrated with a college's
official placement workflow.

### ATS Systems

Strong resume screening but generally recruiter-oriented.

### Coding Platforms

Strong coding practice but disconnected from specific campus placement
drives.

### AI Interview Platforms

Strong interview simulation but not necessarily integrated with the
student's college profile and job opportunity.

### Traditional T&P Communication

Familiar but fragmented and manual.

PLACIVO connects these functions into one student-centered placement
loop.

------------------------------------------------------------------------

# 59. Feasibility

## Technical Feasibility

High.

The system can be implemented using:

-   modern web frameworks
-   REST APIs
-   databases
-   object storage
-   LLM APIs
-   NLP
-   existing notification services

Large AI models do not need to be trained from scratch for the MVP.

------------------------------------------------------------------------

## Financial Feasibility

Moderate to high.

Costs include:

-   AI APIs
-   hosting
-   database
-   storage
-   notification services

Cost control mechanisms should include:

-   caching
-   rate limiting
-   model selection
-   asynchronous processing
-   free/academic tiers where suitable

------------------------------------------------------------------------

## Operational Feasibility

High.

The system follows existing T&P processes while reducing manual effort.

------------------------------------------------------------------------

## Time Feasibility

Moderate to high if implemented incrementally.

Core modules should be built before advanced AI/recruiter features.

------------------------------------------------------------------------

# 60. Phased Implementation Plan

## Phase 0 --- Foundation

-   Repository architecture
-   Coding standards
-   Design system
-   Database foundation
-   API conventions
-   CI/testing foundation

## Phase 1 --- Student Profile

-   Resume-first onboarding
-   Resume upload
-   Resume extraction
-   Student profile
-   Academics
-   Skills
-   Projects
-   Experience
-   Certifications
-   External profiles
-   Profile completion
-   Student dashboard

## Phase 2 --- Authentication

-   Login
-   Registration
-   Role management
-   Password recovery
-   Session security

## Phase 3 --- T&P Administration

-   Admin dashboard
-   Company management
-   Job management
-   Verification
-   Publishing

## Phase 4 --- Job Intelligence

-   Job description analyzer
-   Eligibility engine
-   Explainability

## Phase 5 --- Career Intelligence

-   ATS resume builder
-   Skill-gap analyzer
-   Preparation roadmap
-   Placement readiness

## Phase 6 --- Preparation

-   DSA
-   Online assessment
-   CS fundamentals

## Phase 7 --- AI Interview

-   Interview generation
-   Text interview
-   Voice mode
-   Feedback
-   Reports

## Phase 8 --- Support

-   Chatbot
-   Notifications

## Phase 9 --- Analytics

-   Student analytics
-   T&P analytics
-   Institutional insights

## Phase 10 --- Advanced Extensions

-   Verified talent intelligence
-   Advanced achievement verification
-   Recruiter discovery
-   predictive analytics
-   multi-agent architecture

------------------------------------------------------------------------

# 61. Future Scope

Potential future extensions include:

1.  Direct recruiter access.
2.  Skill-based candidate discovery.
3.  Cross-college placement network.
4.  Verified GitHub achievements.
5.  Verified hackathon achievements.
6.  Open-source verification.
7.  Certificate authenticity verification.
8.  Project authenticity verification.
9.  AI assessment proctoring.
10. Anti-cheating systems.
11. Predictive placement analytics.
12. Skill-demand forecasting.
13. Salary recommendation.
14. Career-path recommendations.
15. Multi-agent AI architecture.
16. Campus skill heatmaps.
17. Institutional training recommendations.

------------------------------------------------------------------------

# 62. Constraints

1.  AI outputs depend on model quality.
2.  External platform APIs may have limitations.
3.  Resume formats vary significantly.
4.  Placement data must be accurate and verified.
5.  AI API usage may incur cost.
6.  Student data requires strict privacy controls.
7.  Mock interview scoring requires validation.
8.  Eligibility criteria may change by company.
9.  Integration availability varies across coding platforms.
10. Final recruitment decisions remain human/institution controlled.

------------------------------------------------------------------------

# 63. Risk Register

  ------------------------------------------------------------------------
  Risk              Probability       Impact            Mitigation
  ----------------- ----------------- ----------------- ------------------
  Incorrect         Medium            High              Rule-based hard
  eligibility                                           criteria + AI
                                                        interpretation +
                                                        T&P override

  AI interview      Medium            Medium            Structured
  inconsistency                                         rubrics +
                                                        calibration

  AI bias           Medium            High              Fairness testing +
                                                        restricted
                                                        attributes + human
                                                        review

  Student data      Medium            High              RBAC +
  exposure                                              encryption +
                                                        secure storage

  API/LLM cost      Medium            Medium            Rate limiting +
                                                        caching + model
                                                        selection

  Incorrect job     Medium            High              T&P verification +
  data                                                  timestamps

  External API      Medium            Medium            Provider
  downtime                                              abstraction +
                                                        cached last-known
                                                        data

  Resume parsing    Medium            Medium            Manual review/edit
  failure                                               flow

  Project time      High              High              Modular phased
  constraints                                           delivery

  False             Medium            High              Explicit
  verification                                          verification
  claims                                                states
  ------------------------------------------------------------------------

------------------------------------------------------------------------

# 64. Ethical and Governance Policy

PLACIVO must operate under the following principles:

### Human-in-the-Loop

Official recruitment decisions remain with authorized personnel.

### Explainability

AI decisions must have understandable reasons.

### Privacy

Student data must be protected.

### Consent

Consent should be obtained for optional external integrations and
interview recording.

### Transparency

Users should know when AI-generated output is being used.

### Fairness

The system should avoid discriminatory criteria.

### Data Minimization

Only required information should be collected.

### Verification Integrity

Student-provided information should not automatically be labeled
verified.

------------------------------------------------------------------------

# 65. Definition of Done

A module is complete only when:

-   UI is implemented
-   backend is implemented
-   database changes are complete
-   API contracts are documented
-   validation exists
-   loading states exist
-   empty states exist
-   error states exist
-   authorization exists
-   tests exist
-   lint/type checks pass
-   build passes
-   documentation is updated
-   no fake production data is used

------------------------------------------------------------------------

# 66. Overall Success Criteria

PLACIVO will be considered successful when it can demonstrate the
following complete journey:

``` text
Student
  ↓
Authenticated
  ↓
Upload Resume
  ↓
Resume Parsed
  ↓
Profile Extracted
  ↓
Student Reviews Profile
  ↓
Student Adds Missing Skills
  ↓
Student Adds GitHub / LinkedIn / Coding Profiles
  ↓
Student Completes Academic Information
  ↓
Profile Completion
  ↓
Student Dashboard
  ↓
T&P Publishes Verified Job
  ↓
Student Sees Job
  ↓
AI Analyzes Job
  ↓
Eligibility Is Calculated
  ↓
Reasons Are Explained
  ↓
Skill Gap Is Identified
  ↓
ATS Resume Is Generated
  ↓
Preparation Roadmap Is Created
  ↓
DSA / OA / CS Preparation
  ↓
AI Mock Interview
  ↓
Feedback
  ↓
Placement Readiness
  ↓
Application Tracking
  ↓
Placement Analytics
```

------------------------------------------------------------------------

# 67. Final Product Principle

PLACIVO should be built around one core idea:

> **Every placement opportunity should become a personalized preparation
> journey for the student.**

A student's resume, academic performance, skills, projects, experience,
certifications, GitHub activity, coding-platform performance and
achievements form the student's **Talent Profile**.

A company's verified job description forms the **Opportunity Profile**.

PLACIVO connects both:

``` text
             STUDENT TALENT PROFILE
                       │
                       │
                       ▼
             ┌─────────────────┐
             │     PLACIVO     │
             │ Intelligence    │
             └─────────────────┘
                       ▲
                       │
                       │
             COMPANY OPPORTUNITY
                       │
                       ▼
             Personalized Journey
```

The platform should therefore evolve from a simple placement portal into
an integrated **Campus Placement Intelligence and Career Preparation
Ecosystem**.

------------------------------------------------------------------------

# Appendix A --- Recommended Repository-Level Documentation

The implementation repository should maintain:

``` text
CLAUDE.md
PROJECT_SPECIFICATION.md
ARCHITECTURE.md
IMPLEMENTATION_ROADMAP.md
SRS.md
API.md
DATABASE.md
SECURITY.md
TESTING.md
DEPLOYMENT.md
```

------------------------------------------------------------------------

# Appendix B --- Recommended Module Identifiers

``` text
M01  Authentication & Authorization
M02  Resume-First Student Onboarding
M03  Student Talent Profile
M04  External Profile Integration
M05  Profile Completion
M06  Student Dashboard
M07  Company Management
M08  Job Management
M09  Job Description Analyzer
M10  AI Eligibility Engine
M11  ATS Resume Builder
M12  Skill Gap Analyzer
M13  Preparation Roadmap
M14  DSA / OA Practice
M15  CS Fundamentals
M16  AI Mock Interview
M17  Placement Chatbot
M18  Notification Service
M19  Application Tracking
M20  Placement Readiness
M21  Student Analytics
M22  T&P Analytics
M23  Verification Layer
M24  Audit & Activity Logging
```

------------------------------------------------------------------------

# Appendix C --- Initial Student Profile Data Model

Conceptual structure:

``` text
Student
│
├── Personal Information
│
├── Academic Profile
│   ├── Degree
│   ├── Branch
│   ├── College
│   ├── CGPA
│   ├── Semester Records
│   └── Backlogs
│
├── Resume
│   ├── Current Version
│   └── Previous Versions
│
├── Skills
│
├── Projects
│
├── Experience
│
├── Certifications
│
├── Hackathons
│
├── Open Source
│
├── Achievements
│
└── External Profiles
    ├── GitHub
    ├── LinkedIn
    ├── LeetCode
    ├── CodeChef
    ├── HackerRank
    └── Other Platforms
```

------------------------------------------------------------------------

# Appendix D --- Reference Source

This SRS is based on and consolidates the project's submitted proposal
document:

**"An Intelligent Campus Placement & Career Preparation Platform"**

Theme:

**AI-Powered Talent Intelligence, Campus Placement & Career Preparation
Ecosystem**

The proposal identifies the centralized placement feed, AI eligibility
engine, ATS resume generation, company-specific preparation, mock
interviews, chatbot, notifications, analytics and talent-profile layer
as the major product areas.

The SRS also incorporates the latest product decision for the Student
Profile:

**Resume-first onboarding → resume extraction → student review → manual
skills → manual external links → academic completion → profile
completion → dashboard.**

------------------------------------------------------------------------

# Document End

**PLACIVO --- AI-Powered Campus Placement Intelligence & Career
Preparation Platform**
