import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { TestimonialService } from './testimonial.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('testimonials')
export class TestimonialController {
  constructor(private readonly testimonialService: TestimonialService) {}

  // PUBLIC
  @Get()
  findAll() {
    return this.testimonialService.findAll();
  }

  @Get('combined')
  findCombined() {
    return this.testimonialService.findCombined();
  }

  // ADMIN
  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() body: any) {
    return this.testimonialService.create(body);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.testimonialService.update(id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.testimonialService.delete(id);
  }
}
