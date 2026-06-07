import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TeamService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.teamMember.findMany({ orderBy: { order: 'asc' } });
  }

  create(data: any) {
    return this.prisma.teamMember.create({ data });
  }

  update(id: string, data: any) {
    return this.prisma.teamMember.update({ where: { id }, data });
  }

  delete(id: string) {
    return this.prisma.teamMember.delete({ where: { id } });
  }
}
