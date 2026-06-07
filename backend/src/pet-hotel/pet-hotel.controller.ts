import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { PetHotelService } from './pet-hotel.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('hotel-rooms')
export class PetHotelController {
  constructor(private readonly petHotelService: PetHotelService) {}

  // PUBLIC
  @Get()
  findAll() {
    return this.petHotelService.findAll();
  }

  // ADMIN
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() body: any) {
    return this.petHotelService.create(body);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.petHotelService.update(id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.petHotelService.delete(id);
  }
}
