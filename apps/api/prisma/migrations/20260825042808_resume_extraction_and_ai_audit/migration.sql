-- CreateEnum
CREATE TYPE "ResumeExtractionStatus" AS ENUM ('PENDING', 'CONFIRMED', 'DISCARDED', 'FAILED');

-- CreateEnum
CREATE TYPE "AIInteractionStatus" AS ENUM ('SUCCESS', 'FAILURE');

-- CreateTable
CREATE TABLE "resume_extractions" (
    "id" TEXT NOT NULL,
    "resumeVersionId" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "status" "ResumeExtractionStatus" NOT NULL DEFAULT 'PENDING',
    "extractedData" JSONB NOT NULL,
    "failureReason" TEXT,
    "confirmedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "resume_extractions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_interaction_logs" (
    "id" TEXT NOT NULL,
    "studentId" TEXT,
    "capability" TEXT NOT NULL,
    "promptVersion" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "status" "AIInteractionStatus" NOT NULL,
    "latencyMs" INTEGER NOT NULL,
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_interaction_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "resume_extractions_resumeVersionId_key" ON "resume_extractions"("resumeVersionId");

-- CreateIndex
CREATE INDEX "resume_extractions_studentId_status_idx" ON "resume_extractions"("studentId", "status");

-- CreateIndex
CREATE INDEX "ai_interaction_logs_capability_createdAt_idx" ON "ai_interaction_logs"("capability", "createdAt");

-- AddForeignKey
ALTER TABLE "resume_extractions" ADD CONSTRAINT "resume_extractions_resumeVersionId_fkey" FOREIGN KEY ("resumeVersionId") REFERENCES "resume_versions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "resume_extractions" ADD CONSTRAINT "resume_extractions_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE;
