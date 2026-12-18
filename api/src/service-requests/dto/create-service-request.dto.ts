import { IsNotEmpty, IsString, IsUUID, MaxLength } from 'class-validator';

// The body the client sends for POST /service-requests.
// No organizationId or status here on purpose: the server sets them (status always starts as PENDING).
export class CreateServiceRequestDto {
  @IsUUID()
  customerId!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  description!: string;
}
    