import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';
import { ServiceRequestStatus } from '../../generated/prisma/client';

// The URL filters for GET /service-requests, e.g. ?status=PENDING&page=2&limit=20.
// URL values arrive as text, so @Type(() => Number) turns "2" into 2 before the checks run.
export class ListServiceRequestsQueryDto {
  // Uses the enum Prisma generated from schema.prisma, so the allowed values live in one place.
  @IsOptional()
  @IsEnum(ServiceRequestStatus)
  status?: ServiceRequestStatus;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;
}
