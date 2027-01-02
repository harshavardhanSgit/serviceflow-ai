import { IsEnum } from 'class-validator';
import { ServiceCategory, ServicePriority } from '../../generated/prisma/client';

// The body the dispatcher sends for PATCH /service-requests/:id/triage.
// Both are required: the triage is one decision (what kind of job + how urgent).
// A value outside the enum (e.g. "URGENT") -> 400. Whether the job may still change is checked in the service (409).
export class SetTriageDto {
  @IsEnum(ServiceCategory)
  category!: ServiceCategory;

  @IsEnum(ServicePriority)
  priority!: ServicePriority;
}
