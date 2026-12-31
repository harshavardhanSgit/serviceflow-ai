-- CreateEnum
CREATE TYPE "ServiceCategory" AS ENUM ('PLUMBING', 'ELECTRICAL', 'AC', 'APPLIANCE', 'CARPENTRY', 'OTHER');

-- CreateEnum
CREATE TYPE "ServicePriority" AS ENUM ('HIGH', 'MEDIUM', 'LOW');

-- CreateEnum
CREATE TYPE "TriageStatus" AS ENUM ('AWAITING', 'ANSWERED', 'FAILED', 'SKIPPED');

-- AlterTable
ALTER TABLE "ServiceRequest" ADD COLUMN     "aiCategory" "ServiceCategory",
ADD COLUMN     "aiPriority" "ServicePriority",
ADD COLUMN     "category" "ServiceCategory",
ADD COLUMN     "priority" "ServicePriority",
ADD COLUMN     "triageAttempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "triageStatus" "TriageStatus" NOT NULL DEFAULT 'AWAITING';
-- Requests created before AI triage existed must not be sent to the AI.
-- The ADD COLUMN above gave every existing row AWAITING (its default), so mark them SKIPPED.
UPDATE "ServiceRequest" SET "triageStatus" = 'SKIPPED';