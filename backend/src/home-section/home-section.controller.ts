import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { HomeSectionService } from './home-section.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('home-sections')
export class HomeSectionController {
  constructor(private svc: HomeSectionService) {}

  // PUBLIC - aktif section siralama
  @Get('active')
  findActive() {
    return this.svc.findActive();
  }

  // ADMIN - tum sectionlar
  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.svc.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() body: any) {
    return this.svc.create(body);
  }

  @UseGuards(JwtAuthGuard)
  @Put('reorder')
  reorder(@Body() body: { sections: { id: string; order: number }[] }) {
    return this.svc.reorder(body.sections);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.svc.delete(id);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  updateSection(@Param('id') id: string, @Body() body: any) {
    return this.svc.update(id, body);
  }

  // Seed - tum verileri olustur (ADMIN ONLY)
  @UseGuards(JwtAuthGuard)
  @Post('seed')
  seed() {
    return this.svc.seed();
  }
}
