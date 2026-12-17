import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCustomerDto } from './dto/create-customer.dto';

// TEMPORARY: the one demo organization created by prisma/seed.ts.
// Replaced by the logged-in user's organization once auth exists.
const DEMO_ORG_ID = '00000000-0000-0000-0000-000000000001';

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateCustomerDto) {
    try {
      return await this.prisma.customer.create({
        // List each field by hand, so nothing extra from the client reaches the DB.
        data: {
          name: dto.name,
          phone: dto.phone,
          email: dto.email,
          address: dto.address,
          organizationId: DEMO_ORG_ID,
        },
      });
    } catch (error) {
      // P2002 = the database refused a duplicate (our @@unique rules).
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException(
          'A customer with this phone or email already exists',
        );
      }
      throw error;
    }
  }
}
