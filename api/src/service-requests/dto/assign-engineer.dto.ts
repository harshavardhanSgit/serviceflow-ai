import { IsUUID, ValidateIf } from 'class-validator';

// The body the client sends for PATCH /service-requests/:id/assignment.
//   { "engineerId": "<uuid>" } -> assign (or replace) the engineer; the job becomes ASSIGNED
//   { "engineerId": null }     -> remove the engineer; the job goes back to PENDING
//   {} or "abc"                -> 400
export class AssignEngineerDto {
  // Skip the UUID check ONLY when the value is exactly null.
  // A missing field is undefined (not null), so it still gets checked and fails with 400.
  @ValidateIf((body: AssignEngineerDto) => body.engineerId !== null)
  @IsUUID()
  engineerId!: string | null;
}
