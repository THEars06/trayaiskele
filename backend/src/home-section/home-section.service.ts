import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class HomeSectionService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.homeSection.findMany({ orderBy: { order: 'asc' } });
  }

  async findActive() {
    return this.prisma.homeSection.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
    });
  }

  async create(data: any) {
    return this.prisma.homeSection.create({ data });
  }

  async update(id: string, data: any) {
    return this.prisma.homeSection.update({ where: { id }, data });
  }

  async delete(id: string) {
    return this.prisma.homeSection.delete({ where: { id } });
  }

  async reorder(sections: { id: string; order: number }[]) {
    const updates = sections.map((s) =>
      this.prisma.homeSection.update({ where: { id: s.id }, data: { order: s.order } }),
    );
    return this.prisma.$transaction(updates);
  }

  async seed() {
    const count = await this.prisma.homeSection.count();
    if (count > 0) return { message: 'Veriler zaten mevcut' };

    await this.prisma.homeSection.createMany({
      data: [
        { component: 'Hero', title: 'Hero Banner', order: 1, isActive: true },
        { component: 'About', title: 'Hakkimizda', order: 2, isActive: true },
        { component: 'Services', title: 'Hizmetler', order: 3, isActive: true },
        { component: 'Faq', title: 'SSS', order: 4, isActive: true },
        { component: 'Blog', title: 'Blog', order: 5, isActive: true },
        { component: 'Team', title: 'Ekibimiz', order: 6, isActive: true },
        { component: 'Testimonials', title: 'Yorumlar', order: 7, isActive: true },
        { component: 'Contact', title: 'Iletisim', order: 8, isActive: true },
      ],
    });

    return { message: 'Section verileri olusturuldu' };
  }
}
