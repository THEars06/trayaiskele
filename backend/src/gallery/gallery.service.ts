import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class GalleryService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly orderBy = [{ order: 'asc' as const }, { createdAt: 'desc' as const }];

  findActive() {
    return this.prisma.galleryItem.findMany({ where: { isActive: true }, orderBy: this.orderBy });
  }

  findAll() {
    return this.prisma.galleryItem.findMany({ orderBy: this.orderBy });
  }

  create(data: { image: string; caption?: string; order?: number; isActive?: boolean }) {
    if (!data?.image?.trim()) throw new BadRequestException('Resim zorunludur');
    return this.prisma.galleryItem.create({
      data: {
        image: data.image,
        caption: data.caption ?? '',
        order: data.order ?? 0,
        isActive: data.isActive ?? true,
      },
    });
  }

  async update(id: string, data: Partial<{ image: string; caption: string; order: number; isActive: boolean }>) {
    const exists = await this.prisma.galleryItem.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Galeri öğesi bulunamadı');
    const { image, caption, order, isActive } = data ?? {};
    return this.prisma.galleryItem.update({
      where: { id },
      data: {
        ...(image !== undefined ? { image } : {}),
        ...(caption !== undefined ? { caption } : {}),
        ...(order !== undefined ? { order } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
      },
    });
  }

  async remove(id: string) {
    const exists = await this.prisma.galleryItem.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Galeri öğesi bulunamadı');
    return this.prisma.galleryItem.delete({ where: { id } });
  }
}
