-- AlterEnum
ALTER TYPE "ServiceRequestStatus" ADD VALUE 'ASSIGNED';

-- CreateTable
CREATE TABLE "ServiceRequestHistory" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "serviceRequestId" UUID NOT NULL,
    "oldStatus" "ServiceRequestStatus",
    "newStatus" "ServiceRequestStatus" NOT NULL,
    "oldEngineerId" UUID,
    "newEngineerId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ServiceRequestHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ServiceRequestHistory_serviceRequestId_createdAt_idx" ON "ServiceRequestHistory"("serviceRequestId", "createdAt");

-- AddForeignKey
ALTER TABLE "ServiceRequestHistory" ADD CONSTRAINT "ServiceRequestHistory_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServiceRequestHistory" ADD CONSTRAINT "ServiceRequestHistory_serviceRequestId_fkey" FOREIGN KEY ("serviceRequestId") REFERENCES "ServiceRequest"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServiceRequestHistory" ADD CONSTRAINT "ServiceRequestHistory_oldEngineerId_fkey" FOREIGN KEY ("oldEngineerId") REFERENCES "Engineer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServiceRequestHistory" ADD CONSTRAINT "ServiceRequestHistory_newEngineerId_fkey" FOREIGN KEY ("newEngineerId") REFERENCES "Engineer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Backfill (written by hand): give every existing job its creation row, so each job's story starts at creation.
-- oldStatus/oldEngineerId are NULL (nothing came before). newStatus/newEngineerId copy the job as it is now,
-- so the newest history row always matches the job. createdAt copies the job's own createdAt, so the order is right.
INSERT INTO "ServiceRequestHistory" ("id", "organizationId", "serviceRequestId", "oldStatus", "newStatus", "oldEngineerId", "newEngineerId", "createdAt")
SELECT gen_random_uuid(), "organizationId", "id", NULL, "status", NULL, "assignedEngineerId", "createdAt"
FROM "ServiceRequest";

-- Status <-> engineer rule (written by hand; Prisma can't express CHECK constraints in schema.prisma):
--   CANCELLED  -> engineer or not, both allowed (cancelled before or after assignment)
--   PENDING    -> must have NO engineer
--   any other  -> MUST have an engineer
-- Written without naming 'ASSIGNED' on purpose: Postgres won't let a new enum value be used
-- in the same migration that adds it.
ALTER TABLE "ServiceRequest" ADD CONSTRAINT "ServiceRequest_status_engineer_check"
CHECK ("status" = 'CANCELLED' OR (("status" = 'PENDING') = ("assignedEngineerId" IS NULL)));
