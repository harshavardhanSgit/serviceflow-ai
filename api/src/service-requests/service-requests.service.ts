import { Injectable, NotFoundException } from '@nestjs/common';
import { DEMO_ORG_ID } from '../common/demo-org';
import { PrismaService } from '../prisma/prisma.service';
import { CreateServiceRequestDto } from './dto/create-service-request.dto';

@Injectable()
export class ServiceRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateServiceRequestDto) {
    // Ownership check: the customer must exist AND belong to our organization.
    // Same 404 for "doesn't exist" and "belongs to another company", so we reveal nothing.
    const customer = await this.prisma.customer.findFirst({
      where: { id: dto.customerId, organizationId: DEMO_ORG_ID },
    });
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    // No status here: the database default makes every new job PENDING.
    return this.prisma.serviceRequest.create({
      data: {
        customerId: dto.customerId,
        description: dto.description,
        organizationId: DEMO_ORG_ID,
      },
    });
  }
}
