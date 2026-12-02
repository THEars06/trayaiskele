import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type ProjectInput = {
  title: string;
  description?: string;
  cover?: string;
  order?: number;
  isActive?: boolean;
  images?: string[];
};

@Injectable()
export class ProjectService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly include = { images: { orderBy: { order: 'asc' as const } } };
  private readonly orderBy = [{ order: 'asc' as const }, { createdAt: 'desc' as const }];

  private cleanImages(images?: string[]) {
    return (Array.isArray(images) ? images : []).filter((i) => typeof i === 'string' && i.trim());
  }

  findActive() {
    return this.prisma.project.findMany({
      where: { isActive: true },
      orderBy: this.orderBy,
      include: this.include,
    });
  }

  findAll() {
    return this.prisma.project.findMany({ orderBy: this.orderBy, include: this.include });
  }

  async findOnePublic(id: string) {
    const row = await this.prisma.project.findUnique({ where: { id }, include: this.include });
    if (!row || !row.isActive) throw new NotFoundException('Proje bulunamadı');
    return row;
  }

  create(data: ProjectInput) {
    if (!data?.title?.trim()) throw new BadRequestException('Proje başlığı zorunludur');
    const images = this.cleanImages(data.images);
    return this.prisma.project.create({
      data: {
        title: data.title.trim(),
        description: data.description ?? '',
        cover: data.cover ?? '',
        order: data.order ?? 0,
        isActive: data.isActive ?? true,
        images: { create: images.map((image, i) => ({ image, order: i })) },
      },
      include: this.include,
    });
  }

  async update(id: string, data: Partial<ProjectInput>) {
    const exists = await this.prisma.project.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Proje bulunamadı');
    const { title, description, cover, order, isActive, images } = data ?? {};
    if (title !== undefined && !title.trim()) throw new BadRequestException('Proje başlığı boş olamaz');

    return this.prisma.$transaction(async (tx) => {
      if (images !== undefined) {
        await tx.projectImage.deleteMany({ where: { projectId: id } });
        const list = this.cleanImages(images);
        if (list.length) {
          await tx.projectImage.createMany({
            data: list.map((image, i) => ({ image, order: i, projectId: id })),
          });
        }
      }
      return tx.project.update({
        where: { id },
        data: {
          ...(title !== undefined ? { title: title.trim() } : {}),
          ...(description !== undefined ? { description } : {}),
          ...(cover !== undefined ? { cover } : {}),
          ...(order !== undefined ? { order } : {}),
          ...(isActive !== undefined ? { isActive } : {}),
        },
        include: this.include,
      });
    });
  }

  async remove(id: string) {
    const exists = await this.prisma.project.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Proje bulunamadı');
    return this.prisma.project.delete({ where: { id } }); // görseller cascade ile silinir
  }
}
