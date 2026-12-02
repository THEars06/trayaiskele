import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { ProjectService } from './project.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('projects')
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Get()
  findActive() {
    return this.projectService.findActive();
  }

  // 'admin' rotası ':id' rotasından önce tanımlı olmalı
  @UseGuards(JwtAuthGuard)
  @Get('admin')
  findAll() {
    return this.projectService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.projectService.findOnePublic(id);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() body: Parameters<ProjectService['create']>[0]) {
    return this.projectService.create(body);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id') id: string, @Body() body: Parameters<ProjectService['update']>[1]) {
    return this.projectService.update(id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.projectService.remove(id);
  }
}
