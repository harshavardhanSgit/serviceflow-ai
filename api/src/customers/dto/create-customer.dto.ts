import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

// The body the client sends for POST /customers.
// No organizationId here on purpose: the server decides the tenant, never the client.
export class CreateCustomerDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  // Indian mobile: exactly 10 digits, first digit 6-9.
  // One fixed format keeps the @@unique([organizationId, phone]) rule reliable.
  @Matches(/^[6-9]\d{9}$/, {
    message: 'phone must be a 10-digit mobile number starting with 6-9',
  })
  phone!: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  address?: string;
}
