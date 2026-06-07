import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { AboutService } from './about.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('about')
export class AboutController {
  constructor(private readonly aboutService: AboutService) {}

  // PUBLIC
  @Get('stats')
  getStats() {
    return this.aboutService.findAllStats();
  }

  @Get('features')
  getFeatures() {
    return this.aboutService.findAllFeatures();
  }

  // ADMIN - Stats
  @UseGuards(JwtAuthGuard)
  @Post('stats')
  createStat(@Body() body: any) {
    return this.aboutService.createStat(body);
  }

  @UseGuards(JwtAuthGuard)
  @Put('stats/:id')
  updateStat(@Param('id') id: string, @Body() body: any) {
    return this.aboutService.updateStat(id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('stats/:id')
  deleteStat(@Param('id') id: string) {
    return this.aboutService.deleteStat(id);
  }

  // ADMIN - Features
  @UseGuards(JwtAuthGuard)
  @Post('features')
  createFeature(@Body() body: any) {
    return this.aboutService.createFeature(body);
  }

  @UseGuards(JwtAuthGuard)
  @Put('features/:id')
  updateFeature(@Param('id') id: string, @Body() body: any) {
    return this.aboutService.updateFeature(id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('features/:id')
  deleteFeature(@Param('id') id: string) {
    return this.aboutService.deleteFeature(id);
  }
}
