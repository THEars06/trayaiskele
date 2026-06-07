import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ClinicServiceService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.clinicService.findMany({ orderBy: { order: 'asc' } });
  }

  create(data: any) {
    return this.prisma.clinicService.create({ data });
  }

  update(id: string, data: any) {
    return this.prisma.clinicService.update({ where: { id }, data });
  }

  delete(id: string) {
    return this.prisma.clinicService.delete({ where: { id } });
  }
}
