import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards,
} from '@nestjs/common';
import {
  CustomerService,
  CreateCustomerDto,
  CreatePetDto,
  CreateVisitDto,
  CreateVaccinationDto,
} from './customer.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('customers')
export class CustomerController {
  constructor(private readonly service: CustomerService) {}

  // ───── Customer ─────
  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.service.findAll({
      search,
      page: page ? parseInt(page) : undefined,
      limit: limit ? parseInt(limit) : undefined,
    });
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Post()
  create(@Body() body: CreateCustomerDto) {
    return this.service.create(body);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: Partial<CreateCustomerDto>) {
    return this.service.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }

  // ───── Pet ─────
  @Post('pets')
  createPet(@Body() body: CreatePetDto) {
    return this.service.createPet(body);
  }

  @Get('pets/:id')
  findPet(@Param('id') id: string) {
    return this.service.findPet(id);
  }

  @Patch('pets/:id')
  updatePet(@Param('id') id: string, @Body() body: Partial<CreatePetDto>) {
    return this.service.updatePet(id, body);
  }

  @Delete('pets/:id')
  removePet(@Param('id') id: string) {
    return this.service.removePet(id);
  }

  // ───── Visit ─────
  @Post('visits')
  createVisit(@Body() body: CreateVisitDto) {
    return this.service.createVisit(body);
  }

  @Patch('visits/:id')
  updateVisit(@Param('id') id: string, @Body() body: Partial<CreateVisitDto>) {
    return this.service.updateVisit(id, body);
  }

  @Delete('visits/:id')
  removeVisit(@Param('id') id: string) {
    return this.service.removeVisit(id);
  }

  // ───── Vaccination ─────
  @Post('vaccinations')
  createVaccination(@Body() body: CreateVaccinationDto) {
    return this.service.createVaccination(body);
  }

  @Patch('vaccinations/:id')
  updateVaccination(@Param('id') id: string, @Body() body: Partial<CreateVaccinationDto>) {
    return this.service.updateVaccination(id, body);
  }

  @Delete('vaccinations/:id')
  removeVaccination(@Param('id') id: string) {
    return this.service.removeVaccination(id);
  }
}
