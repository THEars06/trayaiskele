import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { VetServiceService } from './vet-service.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('services')
export class VetServiceController {
  constructor(private readonly vetServiceService: VetServiceService) {}

  // PUBLIC
  @Get()
  findAll() {
    return this.vetServiceService.findAll();
  }

  // ADMIN
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() body: any) {
    return this.vetServiceService.create(body);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.vetServiceService.update(id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.vetServiceService.delete(id);
  }
}
