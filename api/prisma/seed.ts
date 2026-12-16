// Seed script: puts sample (made-up) data into the database.
// Safe to run many times: upsert with a fixed id never creates duplicates.
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// Fixed id, so every run targets the same row.
const DEMO_ORG_ID = '00000000-0000-0000-0000-000000000001';

async function main() {
  const org = await prisma.organization.upsert({
    where: { id: DEMO_ORG_ID },
    update: {},
    create: { id: DEMO_ORG_ID, name: 'Cool Air Services' },
  });
  console.log('Seeded organization:', org.id, org.name);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
