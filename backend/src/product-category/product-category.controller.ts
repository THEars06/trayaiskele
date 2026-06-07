import {
  Controller, Get, Post, Patch, Delete, Body, Param, UseGuards,
} from '@nestjs/common';
import { ProductCategoryService } from './product-category.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('product-categories')
export class ProductCategoryController {
  constructor(private readonly service: ProductCategoryService) {}

  // Public — frontend mağaza için kategorileri okuyabilir
  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  // Aşağısı sadece admin (JWT korumalı)
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() body: { name: string; isActive?: boolean; parentId?: string | null }) {
    return this.service.create(body);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() body: { name?: string; isActive?: boolean; parentId?: string | null },
  ) {
    return this.service.update(id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
