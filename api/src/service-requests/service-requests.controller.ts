import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { AssignEngineerDto } from './dto/assign-engineer.dto';
import { CreateServiceRequestDto } from './dto/create-service-request.dto';
import { ListServiceRequestsQueryDto } from './dto/list-service-requests.query.dto';
import { ServiceRequestsService } from './service-requests.service';
import { UpdateStatusDto } from './dto/update-status.dto';
import { SetTriageDto } from './dto/set-triage.dto';

// Every route in this class starts with /service-requests.
@Controller('service-requests')
export class ServiceRequestsController {
  constructor(
    private readonly serviceRequestsService: ServiceRequestsService,
  ) {}

  @Post()
  create(@Body() dto: CreateServiceRequestDto) {
    return this.serviceRequestsService.create(dto);
  }

  // GET /service-requests?status=PENDING&page=1&limit=20 (all three are optional).
  @Get()
  findAll(@Query() query: ListServiceRequestsQueryDto) {
    return this.serviceRequestsService.findAll(query);
  }

  // PATCH /service-requests/:id/assignment   body: { "engineerId": "<uuid>" } or { "engineerId": null }
  // ParseUUIDPipe: if :id isn't a real UUID, answer 400 before the service runs.
  @Patch(':id/assignment')
  assign(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AssignEngineerDto,
  ) {
    return this.serviceRequestsService.assign(id, dto);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateStatusDto,
  ) {
    return this.serviceRequestsService.updateStatus(id, dto);
  }

  // PATCH /service-requests/:id/triage   body: { "category": "PLUMBING", "priority": "HIGH" }
  // The dispatcher's final answer. The AI's suggestion (aiCategory/aiPriority) is never changed here.
  @Patch(':id/triage')
  setTriage(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SetTriageDto,
  ) {
    return this.serviceRequestsService.setTriage(id, dto);
  }
}
