import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ClinicServiceService } from './clinic-service.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('clinic-services')
export class ClinicServiceController {
  constructor(private readonly clinicService: ClinicServiceService) {}

  // PUBLIC
  @Get()
  findAll() {
    return this.clinicService.findAll();
  }

  // ADMIN
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() body: any) {
    return this.clinicService.create(body);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.clinicService.update(id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.clinicService.delete(id);
  }
}
