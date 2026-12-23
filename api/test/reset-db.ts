import { PrismaService } from '../src/prisma/prisma.service';

// Empties the tables tests write to, so every test starts clean.
// Children first: a customer can't be deleted while it has service requests (onDelete: Restrict).
// The organization stays: tests create it once in beforeAll.
export async function resetDatabase(prisma: PrismaService): Promise<void> {
  await prisma.serviceRequest.deleteMany();
  await prisma.customer.deleteMany();
}
