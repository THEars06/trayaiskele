import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class HeroService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.heroItem.findMany({ orderBy: { order: 'asc' } });
  }

  findActive() {
    return this.prisma.heroItem.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    });
  }

  create(data: any) {
    return this.prisma.heroItem.create({ data });
  }

  update(id: string, data: any) {
    return this.prisma.heroItem.update({ where: { id }, data });
  }

  delete(id: string) {
    return this.prisma.heroItem.delete({ where: { id } });
  }
}
