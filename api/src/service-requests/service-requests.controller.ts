import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CreateServiceRequestDto } from './dto/create-service-request.dto';
import { ListServiceRequestsQueryDto } from './dto/list-service-requests.query.dto';
import { ServiceRequestsService } from './service-requests.service';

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
}
