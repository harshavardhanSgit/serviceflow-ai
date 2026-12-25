import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEngineerDto } from './dto/create-engineer.dto';
import { DEMO_ORG_ID } from '../common/demo-org';

@Injectable()
export class EngineersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateEngineerDto) {
    try {
      return await this.prisma.engineer.create({
        // List each field by hand, so nothing extra from the client reaches the DB.
        data: {
          name: dto.name,
          phone: dto.phone,
          email: dto.email,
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
          'An engineer with this phone or email already exists',
        );
      }
      throw error;
    }
  }
}
