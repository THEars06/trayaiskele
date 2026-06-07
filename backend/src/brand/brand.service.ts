import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BrandService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.brand.findMany({ orderBy: [{ order: 'asc' }, { name: 'asc' }] });
  }

  findActive() {
    return this.prisma.brand.findMany({
      where: { isActive: true },
      orderBy: [{ order: 'asc' }, { name: 'asc' }],
    });
  }

  create(data: { name: string; logo?: string; order?: number; isActive?: boolean }) {
    return this.prisma.brand.create({ data: { name: data.name, logo: data.logo ?? '', order: data.order ?? 0, isActive: data.isActive ?? true } });
  }

  async update(id: string, data: Partial<{ name: string; logo: string; order: number; isActive: boolean }>) {
    const exists = await this.prisma.brand.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Marka bulunamadı');
    return this.prisma.brand.update({ where: { id }, data });
  }

  async remove(id: string) {
    const exists = await this.prisma.brand.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Marka bulunamadı');
    return this.prisma.brand.delete({ where: { id } });
  }
}
