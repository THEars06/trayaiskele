import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { BrandService } from './brand.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('brands')
export class BrandController {
  constructor(private readonly brandService: BrandService) {}

  @Get()
  findAll() { return this.brandService.findAll(); }

  @Get('active')
  findActive() { return this.brandService.findActive(); }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() body: { name: string; logo?: string; order?: number; isActive?: boolean }) {
    return this.brandService.create(body);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() body: Parameters<BrandService['update']>[1]) {
    return this.brandService.update(id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.brandService.remove(id);
  }
}
