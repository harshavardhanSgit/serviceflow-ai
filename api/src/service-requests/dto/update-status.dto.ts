import { IsIn } from 'class-validator';
import { ServiceRequestStatus } from '../../generated/prisma/client';

// The body the client sends for PATCH /service-requests/:id/status.
// Only these 4 are ever accepted here. PENDING and ASSIGNED are left out on purpose:
// only PATCH /service-requests/:id/assignment sets those (by removing or adding the engineer).
// Anything else -> 400. Whether the move is allowed FROM the job's current status is checked in the service (409).
const ALLOWED_STATUSES = [
  ServiceRequestStatus.IN_PROGRESS,
  ServiceRequestStatus.ON_HOLD,
  ServiceRequestStatus.COMPLETED,
  ServiceRequestStatus.CANCELLED,
];

export class UpdateStatusDto {
  @IsIn(ALLOWED_STATUSES)
  status!: ServiceRequestStatus;
}
