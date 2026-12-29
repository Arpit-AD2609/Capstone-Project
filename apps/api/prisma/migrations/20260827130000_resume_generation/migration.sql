-- AlterTable: file-backed columns become optional (GENERATED resumes have no file)
ALTER TABLE "resume_versions" ALTER COLUMN "storageKey" DROP NOT NULL;
ALTER TABLE "resume_versions" ALTER COLUMN "fileType" DROP NOT NULL;
ALTER TABLE "resume_versions" ALTER COLUMN "fileSizeBytes" DROP NOT NULL;

-- AlterTable: GENERATED-resume content + chosen template
ALTER TABLE "resume_versions" ADD COLUMN     "generatedContent" JSONB;
ALTER TABLE "resume_versions" ADD COLUMN     "templateId" TEXT;
