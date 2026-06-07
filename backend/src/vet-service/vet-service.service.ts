import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VetServiceService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.service.findMany({ orderBy: { order: 'asc' } });
  }

  create(data: any) {
    return this.prisma.service.create({ data });
  }

  update(id: string, data: any) {
    return this.prisma.service.update({ where: { id }, data });
  }

  delete(id: string) {
    return this.prisma.service.delete({ where: { id } });
  }
}
