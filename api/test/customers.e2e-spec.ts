import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/common/configure-app';
import { DEMO_ORG_ID } from '../src/common/demo-org';
import { PrismaService } from '../src/prisma/prisma.service';
import { resetDatabase } from './reset-db';

describe('POST /customers', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;

  // Set up once: build the app exactly like main.ts does, then make sure the demo org exists.
  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    configureApp(app); // the same validation rules as the real app
    await app.init();

    prisma = app.get(PrismaService);
    await prisma.organization.upsert({
      where: { id: DEMO_ORG_ID },
      update: {},
      create: { id: DEMO_ORG_ID, name: 'Test Org' },
    });
  });

  // Before every test: empty the tables, so no test sees another test's (or run's) leftovers.
  beforeEach(async () => {
    await resetDatabase(prisma);
  });

  // Close once: shuts the app down, which also disconnects Prisma (onModuleDestroy).
  afterAll(async () => {
    await app.close();
  });

  it('creates a customer and returns 201', async () => {
    // Do
    const response = await request(app.getHttpServer())
      .post('/customers')
      .send({ name: 'Asha Rao', phone: '9876500001' });

    // Check
    expect(response.status).toBe(201);
    const body = response.body as { name: string; organizationId: string };
    expect(body.name).toBe('Asha Rao');
    expect(body.organizationId).toBe(DEMO_ORG_ID); // the server set it, not the client
  });

  it('rejects a duplicate phone with 409', async () => {
    // Prepare: this test creates its own first customer
    const customer = { name: 'Ravi Teja', phone: '9876500002' };
    await request(app.getHttpServer()).post('/customers').send(customer);

    // Do: send the same phone again
    const response = await request(app.getHttpServer())
      .post('/customers')
      .send(customer);

    // Check
    expect(response.status).toBe(409);
  });

  it('rejects an invalid phone with 400', async () => {
    const response = await request(app.getHttpServer())
      .post('/customers')
      .send({ name: 'Meena', phone: 'abc' });

    expect(response.status).toBe(400);
    expect(JSON.stringify(response.body)).toContain(
      'phone must be a 10-digit mobile number starting with 6-9',
    );
  });
});
