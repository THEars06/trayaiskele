import { Controller, Get, Post, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ContactInfoService } from './contact-info.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('contact-info')
export class ContactInfoController {
  constructor(private readonly contactInfoService: ContactInfoService) {}

  // PUBLIC
  @Get()
  findAll() {
    return this.contactInfoService.findAll();
  }

  // ADMIN
  @UseGuards(JwtAuthGuard)
  @Post()
  upsert(@Body() body: { key: string; value: string } | Array<{ key: string; value: string }>) {
    if (Array.isArray(body)) {
      return Promise.all(body.map((item) => this.contactInfoService.upsert(item.key, item.value)));
    }
    return this.contactInfoService.upsert(body.key, body.value);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.contactInfoService.delete(id);
  }
}
