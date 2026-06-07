import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SiteSettingService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.siteSetting.findMany();
  }

  async get(key: string): Promise<string> {
    const s = await this.prisma.siteSetting.findUnique({ where: { key } });
    return s?.value ?? '';
  }

  async upsert(key: string, value: string) {
    return this.prisma.siteSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  async upsertMany(items: { key: string; value: string }[]) {
    return Promise.all(items.map((i) => this.upsert(i.key, i.value)));
  }
}
