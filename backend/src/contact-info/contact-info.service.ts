import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ContactInfoService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.contactInfo.findMany();
  }

  upsert(key: string, value: string) {
    return this.prisma.contactInfo.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  delete(id: string) {
    return this.prisma.contactInfo.delete({ where: { id } });
  }
}
