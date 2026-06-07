import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PetHotelService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.hotelRoom.findMany({ orderBy: { order: 'asc' } });
  }

  create(data: any) {
    return this.prisma.hotelRoom.create({ data });
  }

  update(id: string, data: any) {
    return this.prisma.hotelRoom.update({ where: { id }, data });
  }

  delete(id: string) {
    return this.prisma.hotelRoom.delete({ where: { id } });
  }
}
