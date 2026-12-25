import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { CustomersModule } from './customers/customers.module';
import { EngineersModule } from './engineers/engineers.module';
import { ServiceRequestsModule } from './service-requests/service-requests.module';

@Module({
  imports: [
    PrismaModule,
    CustomersModule,
    ServiceRequestsModule,
    EngineersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
