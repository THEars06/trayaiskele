import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReferenceService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly orderBy = [{ order: 'asc' as const }, { createdAt: 'desc' as const }];

  findActive() {
    return this.prisma.referenceItem.findMany({ where: { isActive: true }, orderBy: this.orderBy });
  }

  findAll() {
    return this.prisma.referenceItem.findMany({ orderBy: this.orderBy });
  }

  create(data: { name?: string; logo: string; order?: number; isActive?: boolean }) {
    if (!data?.logo?.trim()) throw new BadRequestException('Logo / görsel zorunludur');
    return this.prisma.referenceItem.create({
      data: {
        name: data.name ?? '',
        logo: data.logo,
        order: data.order ?? 0,
        isActive: data.isActive ?? true,
      },
    });
  }

  async update(id: string, data: Partial<{ name: string; logo: string; order: number; isActive: boolean }>) {
    const exists = await this.prisma.referenceItem.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Referans bulunamadı');
    const { name, logo, order, isActive } = data ?? {};
    return this.prisma.referenceItem.update({
      where: { id },
      data: {
        ...(name !== undefined ? { name } : {}),
        ...(logo !== undefined ? { logo } : {}),
        ...(order !== undefined ? { order } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
      },
    });
  }

  async remove(id: string) {
    const exists = await this.prisma.referenceItem.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Referans bulunamadı');
    return this.prisma.referenceItem.delete({ where: { id } });
  }
}
