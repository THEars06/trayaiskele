import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { SiteSettingService } from './site-setting.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('site-settings')
export class SiteSettingController {
  constructor(private readonly siteSettingService: SiteSettingService) {}

  // PUBLIC — frontend'in WP numarasını okuması için
  @Get()
  findAll() {
    return this.siteSettingService.findAll();
  }

  // ADMIN
  @UseGuards(JwtAuthGuard)
  @Post()
  upsertMany(@Body() body: { key: string; value: string } | Array<{ key: string; value: string }>) {
    if (Array.isArray(body)) {
      return this.siteSettingService.upsertMany(body);
    }
    return this.siteSettingService.upsert(body.key, body.value);
  }
}
