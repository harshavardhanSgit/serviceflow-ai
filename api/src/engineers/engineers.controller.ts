import { Controller, Post, Body } from '@nestjs/common';
import { CreateEngineerDto } from './dto/create-engineer.dto';
import { EngineersService } from './engineers.service';

@Controller('engineers')
export class EngineersController {
  constructor(private readonly engineersService: EngineersService) {}

  @Post()
  create(@Body() dto: CreateEngineerDto) {
    return this.engineersService.create(dto);
  }
}
