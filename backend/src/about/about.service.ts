import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AboutService {
  constructor(private prisma: PrismaService) {}

  // =================== STATS ===================
  findAllStats() {
    return this.prisma.aboutStat.findMany({ orderBy: { order: 'asc' } });
  }

  createStat(data: any) {
    return this.prisma.aboutStat.create({ data });
  }

  updateStat(id: string, data: any) {
    return this.prisma.aboutStat.update({ where: { id }, data });
  }

  deleteStat(id: string) {
    return this.prisma.aboutStat.delete({ where: { id } });
  }

  // =================== FEATURES ===================
  findAllFeatures() {
    return this.prisma.aboutFeature.findMany({ orderBy: { order: 'asc' } });
  }

  createFeature(data: any) {
    return this.prisma.aboutFeature.create({ data });
  }

  updateFeature(id: string, data: any) {
    return this.prisma.aboutFeature.update({ where: { id }, data });
  }

  deleteFeature(id: string) {
    return this.prisma.aboutFeature.delete({ where: { id } });
  }
}
