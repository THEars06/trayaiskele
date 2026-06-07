import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FaqService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.faqItem.findMany({ orderBy: { order: 'asc' } });
  }

  create(data: any) {
    return this.prisma.faqItem.create({ data });
  }

  update(id: string, data: any) {
    return this.prisma.faqItem.update({ where: { id }, data });
  }

  delete(id: string) {
    return this.prisma.faqItem.delete({ where: { id } });
  }
}
