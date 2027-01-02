import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DEMO_ORG_ID } from '../common/demo-org';
import { Prisma, ServiceRequestStatus } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateServiceRequestDto } from './dto/create-service-request.dto';
import { ListServiceRequestsQueryDto } from './dto/list-service-requests.query.dto';
import { AssignEngineerDto } from './dto/assign-engineer.dto';
import { UpdateStatusDto } from './dto/update-status.dto';
import { SetTriageDto } from './dto/set-triage.dto';

// The transitions table for PATCH /service-requests/:id/status: from each status, where it may go.
// PENDING and ASSIGNED never appear on the right: only /assignment sets those.
// Record<ServiceRequestStatus, ...> makes TypeScript insist every status has a row, so a new status can't be forgotten.
const ALLOWED_STATUS_MOVES: Record<
  ServiceRequestStatus,
  ServiceRequestStatus[]
> = {
  PENDING: ['CANCELLED'],
  ASSIGNED: ['IN_PROGRESS', 'CANCELLED'],
  IN_PROGRESS: ['ON_HOLD', 'COMPLETED', 'CANCELLED'],
  ON_HOLD: ['IN_PROGRESS', 'CANCELLED'],
  COMPLETED: [], // final
  CANCELLED: [], // final
};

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
    // Nested write: the job AND its creation history row in one call. Prisma creates the job first,
    // fills in serviceRequestId on the history row by itself, and runs both in one transaction.
    return this.prisma.serviceRequest.create({
      data: {
        customerId: dto.customerId,
        description: dto.description,
        organizationId: DEMO_ORG_ID,
        history: {
          create: {
            organizationId: DEMO_ORG_ID,
            oldStatus: null, // nothing came before creation
            newStatus: 'PENDING',
            oldEngineerId: null,
            newEngineerId: null, // a new job has no engineer yet
          },
        },
      },
    });
  }

  async findAll(query: ListServiceRequestsQueryDto) {
    const { status, page, limit } = query;

    // 1. One filter for both questions, so the total can never count another company's jobs.
    //    If status is undefined, Prisma ignores it: no status filter.
    const where: Prisma.ServiceRequestWhereInput = {
      organizationId: DEMO_ORG_ID,
      status,
    };

    // 2. Both questions in one transaction, so the page and the total come from the same moment.
    const [data, total] = await this.prisma.$transaction([
      this.prisma.serviceRequest.findMany({
        where,
        include: {
          customer: { select: { name: true, email: true, phone: true } },
        },
        // Newest first; id breaks ties so no job appears on two pages (or none).
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.serviceRequest.count({ where }),
    ]);

    // 3. The page of jobs, plus what the screen needs to draw "page 2 of 5".
    return { data, page, limit, total };
  }

  async assign(id: string, dto: AssignEngineerDto) {
    // 3a. Job checks. The job must exist AND belong to our organization.
    // Same 404 for "doesn't exist" and "belongs to another company", so we reveal nothing.
    const serviceRequest = await this.prisma.serviceRequest.findFirst({
      where: { id, organizationId: DEMO_ORG_ID },
    });
    if (!serviceRequest) {
      throw new NotFoundException('service request not found');
    }
    // A COMPLETED or CANCELLED job is closed: too late to change its engineer.
    if (
      serviceRequest.status === 'COMPLETED' ||
      serviceRequest.status === 'CANCELLED'
    ) {
      throw new ConflictException(
        'This service request is closed, so its engineer cannot be changed',
      );
    }
    // Same engineer as now (or null on a job that already has none): nothing would change.
    // Return the job as it is: no write, no history row. Idempotent: sending it twice = sending it once.
    if (dto.engineerId === serviceRequest.assignedEngineerId) {
      return serviceRequest;
    }

    // 3b. Engineer checks, ONLY when assigning. null means "remove the engineer": nobody to check.
    if (dto.engineerId !== null) {
      const engineer = await this.prisma.engineer.findFirst({
        where: { id: dto.engineerId, organizationId: DEMO_ORG_ID },
      });
      if (!engineer) {
        throw new NotFoundException('Engineer not found');
      }
      // Found, but has left the company: exists, but their state says no.
      if (!engineer.isActive) {
        throw new ConflictException(
          'This engineer is inactive and cannot be assigned',
        );
      }
    }

    // 4. Work out the new status. Engineer given -> ASSIGNED. null (engineer removed) -> back to PENDING.
    const newStatus = dto.engineerId !== null ? 'ASSIGNED' : 'PENDING';

    // 5. Interactive transaction, same as updateStatus(): the job change and its history row
    //    happen together or not at all, and a throw inside cancels everything.
    return this.prisma.$transaction(async (tx) => {
      // Write 1, guarded against the race: change the job ONLY if it is still exactly as we read it in 3a
      // (same status, same engineer). If another dispatcher got there first, nothing matches: count = 0.
      const { count } = await tx.serviceRequest.updateMany({
        where: {
          id,
          status: serviceRequest.status,
          assignedEngineerId: serviceRequest.assignedEngineerId,
        },
        data: { status: newStatus, assignedEngineerId: dto.engineerId },
      });
      if (count === 0) {
        throw new ConflictException(
          'This service request was just changed by someone else. Reload and try again.',
        );
      }

      // Write 2: one new history row. Old values come from the job we read in 3a.
      await tx.serviceRequestHistory.create({
        data: {
          organizationId: DEMO_ORG_ID,
          serviceRequestId: id,
          oldStatus: serviceRequest.status,
          newStatus,
          oldEngineerId: serviceRequest.assignedEngineerId,
          newEngineerId: dto.engineerId,
        },
      });

      // 6. Read the updated job back and send it, so the screen shows the new engineer and status (200 by default).
      return tx.serviceRequest.findUniqueOrThrow({ where: { id } });
    });
  }

  async updateStatus(id: string, dto: UpdateStatusDto) {
    // 3. Job checks. Same as assign(): must exist AND be ours, else the same 404.
    const serviceRequest = await this.prisma.serviceRequest.findFirst({
      where: { id, organizationId: DEMO_ORG_ID },
    });
    if (!serviceRequest) {
      throw new NotFoundException('service request not found');
    }

    // The move must be in the transitions table: take the row for the CURRENT status,
    // then check the new status is in that row's list.
    const allowedMoves = ALLOWED_STATUS_MOVES[serviceRequest.status];
    if (!allowedMoves.includes(dto.status)) {
      throw new ConflictException(
        `Cannot move a service request from ${serviceRequest.status} to ${dto.status}`,
      );
    }

    // 5. Interactive transaction: we can run code BETWEEN the writes.
    //    A throw anywhere inside cancels everything, like ROLLBACK in psql.
    return this.prisma.$transaction(async (tx) => {
      // Write 1, guarded against the race: change the job ONLY if it is still exactly as we read it above
      // (same status, same engineer). If someone changed it in the meantime, nothing matches: count = 0.
      const { count } = await tx.serviceRequest.updateMany({
        where: {
          id,
          status: serviceRequest.status,
          assignedEngineerId: serviceRequest.assignedEngineerId,
        },
        data: { status: dto.status },
      });
      if (count === 0) {
        throw new ConflictException(
          'This service request was just changed by someone else. Reload and try again.',
        );
      }

      // Write 2: one new history row. Engineer old = new, because it didn't change.
      await tx.serviceRequestHistory.create({
        data: {
          organizationId: DEMO_ORG_ID,
          serviceRequestId: id,
          oldStatus: serviceRequest.status,
          newStatus: dto.status,
          oldEngineerId: serviceRequest.assignedEngineerId,
          newEngineerId: serviceRequest.assignedEngineerId,
        },
      });

      // 6. updateMany only returns a count, not the job, so read the job back and send it (200 by default).
      return tx.serviceRequest.findUniqueOrThrow({ where: { id } });
    });
  }

  async setTriage(id: string, dto: SetTriageDto) {
    // 1. Job checks. Same as assign(): must exist AND be ours, else the same 404.
    const serviceRequest = await this.prisma.serviceRequest.findFirst({
      where: { id, organizationId: DEMO_ORG_ID },
    });
    if (!serviceRequest) {
      throw new NotFoundException('service request not found');
    }
    // A closed job's triage is locked, so nobody can rewrite it later
    // (e.g. HIGH -> LOW after the job missed its 1-hour deadline).
    if (
      serviceRequest.status === 'COMPLETED' ||
      serviceRequest.status === 'CANCELLED'
    ) {
      throw new ConflictException(
        'This service request is closed, so its triage cannot be changed',
      );
    }
    // No check on triageStatus: the dispatcher never waits for the AI.

    // 2. Only the dispatcher's final answer changes. aiCategory/aiPriority stay as the AI left them.
    //    Guarded against the race: write ONLY if the job is still not closed at the moment of writing.
    //    If someone closed it after our check above, nothing matches: count = 0 -> 409.
    //    notIn (not "same status as we read"): an IN_PROGRESS -> ON_HOLD move in between is harmless for triage.
    //    One UPDATE on one table, so no transaction needed.
    const { count } = await this.prisma.serviceRequest.updateMany({
      where: { id, status: { notIn: ['COMPLETED', 'CANCELLED'] } },
      data: { category: dto.category, priority: dto.priority },
    });
    if (count === 0) {
      throw new ConflictException(
        'This service request was just closed by someone else, so its triage cannot be changed',
      );
    }

    // 3. updateMany only returns a count, so read the job back and send it (200 by default).
    return this.prisma.serviceRequest.findUniqueOrThrow({ where: { id } });
  }
}
