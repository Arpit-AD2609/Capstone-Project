-- CreateEnum
CREATE TYPE "PriorEducationLevel" AS ENUM ('TENTH', 'TWELFTH', 'DIPLOMA');

-- CreateEnum
CREATE TYPE "SkillCategory" AS ENUM ('LANGUAGE', 'FRAMEWORK', 'LIBRARY', 'DATABASE', 'CLOUD', 'DEVOPS', 'AI_ML', 'DSA', 'CS_FUNDAMENTALS', 'WEB', 'MOBILE', 'OTHER');

-- CreateEnum
CREATE TYPE "ProficiencyLevel" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT');

-- CreateEnum
CREATE TYPE "DataSource" AS ENUM ('USER_ENTERED', 'DOCUMENT_EXTRACTED', 'API_IMPORTED', 'AI_EXTRACTED', 'ADMIN_VERIFIED', 'EXTERNALLY_VERIFIED');

-- CreateEnum
CREATE TYPE "ExperienceType" AS ENUM ('INTERNSHIP', 'WORK', 'FREELANCE', 'RESEARCH', 'VOLUNTEERING', 'LEADERSHIP');

-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('UNVERIFIED', 'PENDING_VERIFICATION', 'VERIFIED', 'REJECTED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "ExternalPlatform" AS ENUM ('GITHUB', 'LINKEDIN', 'LEETCODE', 'CODECHEF', 'HACKERRANK');

-- CreateEnum
CREATE TYPE "ResumeSource" AS ENUM ('UPLOADED', 'GENERATED');

-- CreateEnum
CREATE TYPE "ResumeStatus" AS ENUM ('ACTIVE', 'ARCHIVED');

-- CreateTable
CREATE TABLE "students" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "phone" TEXT,
    "dateOfBirth" TIMESTAMP(3),
    "gender" TEXT,
    "location" TEXT,
    "photoUrl" TEXT,
    "college" TEXT,
    "degree" TEXT,
    "branch" TEXT,
    "graduationYear" INTEGER,
    "currentCgpa" DOUBLE PRECISION,
    "activeBacklogs" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "students_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "semester_records" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "semester" INTEGER NOT NULL,
    "sgpa" DOUBLE PRECISION,
    "cgpa" DOUBLE PRECISION,
    "backlogCount" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "semester_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "prior_education" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "level" "PriorEducationLevel" NOT NULL,
    "institute" TEXT,
    "board" TEXT,
    "percentage" DOUBLE PRECISION,
    "yearOfPassing" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "prior_education_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "skills" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "SkillCategory" NOT NULL,
    "proficiency" "ProficiencyLevel" NOT NULL DEFAULT 'BEGINNER',
    "experienceMonths" INTEGER,
    "source" "DataSource" NOT NULL DEFAULT 'USER_ENTERED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "skills_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projects" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "problemSolved" TEXT,
    "technologies" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "githubUrl" TEXT,
    "demoUrl" TEXT,
    "role" TEXT,
    "projectType" TEXT,
    "achievement" TEXT,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "hackathonId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "experience" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "type" "ExperienceType" NOT NULL,
    "organization" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "description" TEXT,
    "technologies" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "experience_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "certifications" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "issuer" TEXT NOT NULL,
    "issueDate" TIMESTAMP(3),
    "expiryDate" TIMESTAMP(3),
    "credentialId" TEXT,
    "credentialUrl" TEXT,
    "fileStorageKey" TEXT,
    "associatedSkills" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "certifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hackathons" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "organizer" TEXT,
    "eventDate" TIMESTAMP(3),
    "position" TEXT,
    "teamName" TEXT,
    "projectName" TEXT,
    "technologies" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "certificateStorageKey" TEXT,
    "githubUrl" TEXT,
    "demoUrl" TEXT,
    "achievement" TEXT,
    "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "hackathons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "open_source_contributions" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "repository" TEXT NOT NULL,
    "organization" TEXT,
    "contributionType" TEXT,
    "prLink" TEXT,
    "issueLink" TEXT,
    "description" TEXT,
    "role" TEXT,
    "contributionDate" TIMESTAMP(3),
    "source" "DataSource" NOT NULL DEFAULT 'USER_ENTERED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "open_source_contributions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "external_platform_profiles" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "platform" "ExternalPlatform" NOT NULL,
    "username" TEXT,
    "profileUrl" TEXT NOT NULL,
    "statistics" JSONB,
    "lastSyncedAt" TIMESTAMP(3),
    "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',
    "source" "DataSource" NOT NULL DEFAULT 'USER_ENTERED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "external_platform_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "resume_versions" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "source" "ResumeSource" NOT NULL DEFAULT 'UPLOADED',
    "filename" TEXT NOT NULL,
    "storageKey" TEXT NOT NULL,
    "fileType" TEXT NOT NULL,
    "fileSizeBytes" INTEGER NOT NULL,
    "version" INTEGER NOT NULL,
    "status" "ResumeStatus" NOT NULL DEFAULT 'ACTIVE',
    "targetJobId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "resume_versions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "students_email_key" ON "students"("email");

-- CreateIndex
CREATE INDEX "semester_records_studentId_idx" ON "semester_records"("studentId");

-- CreateIndex
CREATE UNIQUE INDEX "semester_records_studentId_semester_key" ON "semester_records"("studentId", "semester");

-- CreateIndex
CREATE INDEX "prior_education_studentId_idx" ON "prior_education"("studentId");

-- CreateIndex
CREATE UNIQUE INDEX "prior_education_studentId_level_key" ON "prior_education"("studentId", "level");

-- CreateIndex
CREATE INDEX "skills_studentId_category_idx" ON "skills"("studentId", "category");

-- CreateIndex
CREATE UNIQUE INDEX "skills_studentId_name_key" ON "skills"("studentId", "name");

-- CreateIndex
CREATE INDEX "projects_studentId_idx" ON "projects"("studentId");

-- CreateIndex
CREATE INDEX "experience_studentId_idx" ON "experience"("studentId");

-- CreateIndex
CREATE INDEX "certifications_studentId_verificationStatus_idx" ON "certifications"("studentId", "verificationStatus");

-- CreateIndex
CREATE INDEX "hackathons_studentId_idx" ON "hackathons"("studentId");

-- CreateIndex
CREATE INDEX "open_source_contributions_studentId_idx" ON "open_source_contributions"("studentId");

-- CreateIndex
CREATE INDEX "external_platform_profiles_studentId_idx" ON "external_platform_profiles"("studentId");

-- CreateIndex
CREATE UNIQUE INDEX "external_platform_profiles_studentId_platform_key" ON "external_platform_profiles"("studentId", "platform");

-- CreateIndex
CREATE INDEX "resume_versions_studentId_source_createdAt_idx" ON "resume_versions"("studentId", "source", "createdAt");

-- AddForeignKey
ALTER TABLE "semester_records" ADD CONSTRAINT "semester_records_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "prior_education" ADD CONSTRAINT "prior_education_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "skills" ADD CONSTRAINT "skills_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projects" ADD CONSTRAINT "projects_hackathonId_fkey" FOREIGN KEY ("hackathonId") REFERENCES "hackathons"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "experience" ADD CONSTRAINT "experience_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "certifications" ADD CONSTRAINT "certifications_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hackathons" ADD CONSTRAINT "hackathons_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "open_source_contributions" ADD CONSTRAINT "open_source_contributions_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "external_platform_profiles" ADD CONSTRAINT "external_platform_profiles_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resume_versions" ADD CONSTRAINT "resume_versions_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;
