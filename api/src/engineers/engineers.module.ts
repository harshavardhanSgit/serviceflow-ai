import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { EngineersController } from './engineers.controller';
import { EngineersService } from './engineers.service';
@Module({
  imports: [PrismaModule],
  controllers: [EngineersController],
  providers: [EngineersService],
})
export class EngineersModule {}
