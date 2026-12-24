-- AlterTable
ALTER TABLE "ServiceRequest" ADD COLUMN     "assignedEngineerId" UUID;

-- CreateTable
CREATE TABLE "Engineer" (
    "id" UUID NOT NULL,
    "organizationId" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Engineer_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Engineer_organizationId_phone_key" ON "Engineer"("organizationId", "phone");

-- CreateIndex
CREATE UNIQUE INDEX "Engineer_organizationId_email_key" ON "Engineer"("organizationId", "email");

-- CreateIndex
CREATE INDEX "ServiceRequest_assignedEngineerId_idx" ON "ServiceRequest"("assignedEngineerId");

-- AddForeignKey
ALTER TABLE "Engineer" ADD CONSTRAINT "Engineer_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ServiceRequest" ADD CONSTRAINT "ServiceRequest_assignedEngineerId_fkey" FOREIGN KEY ("assignedEngineerId") REFERENCES "Engineer"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
