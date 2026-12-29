import { PrismaService } from '../src/prisma/prisma.service';

// Empties the tables tests write to, so every test starts clean.
// TRUNCATE empties all listed tables in one statement, so the order of foreign keys doesn't matter.
// CASCADE also empties any table that points to these (a child table added later and not listed here).
// Safe because setup-env.ts refuses to run tests on a database whose name doesn't end with _test.
// The organization stays (it is a parent, not a child): tests create it once in beforeAll.
// Table names are in double quotes because Prisma created them with capital letters.
export async function resetDatabase(prisma: PrismaService): Promise<void> {
  await prisma.$executeRaw`TRUNCATE "ServiceRequestHistory", "ServiceRequest", "Customer", "Engineer" CASCADE`;
}
