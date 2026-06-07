import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { AppointmentService } from './appointment.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('appointments')
export class AppointmentController {
  constructor(private readonly appointmentService: AppointmentService) {}

  // PUBLIC — müşteri randevu oluşturur
  @Post('book')
  book(
    @Body()
    body: {
      name: string;
      phone: string;
      email?: string;
      petName?: string;
      petType?: string;
      service?: string;
      note?: string;
      date?: string;
      time?: string;
    },
  ) {
    return this.appointmentService.create({ ...body, source: 'web' });
  }

  // ADMIN
  @UseGuards(JwtAuthGuard)
  @Get()
  findAll() {
    return this.appointmentService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Body() body: Parameters<AppointmentService['create']>[0]) {
    return this.appointmentService.create({ ...body, source: 'panel' });
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id')
  update(@Param('id') id: string, @Body() body: Parameters<AppointmentService['update']>[1]) {
    return this.appointmentService.update(id, body);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.appointmentService.remove(id);
  }
}
