import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface CreateCustomerDto {
  fullName: string;
  phone: string;
  email?: string;
  address?: string;
  note?: string;
}

export interface CreatePetDto {
  customerId: string;
  name: string;
  species?: string;
  breed?: string;
  gender?: string;
  birthDate?: string;
  weight?: string;
  color?: string;
  microchip?: string;
  note?: string;
  image?: string;
}

export interface CreateVisitDto {
  customerId: string;
  petId: string;
  date: string;
  reason?: string;
  diagnosis?: string;
  treatment?: string;
  medications?: string;
  weight?: string;
  temperature?: string;
  cost?: string;
  veterinary?: string;
  nextVisit?: string;
  note?: string;
}

export interface CreateVaccinationDto {
  petId: string;
  name: string;
  date: string;
  nextDate?: string;
  veterinary?: string;
  batchNo?: string;
  note?: string;
}

@Injectable()
export class CustomerService {
  constructor(private readonly prisma: PrismaService) {}

  // ───────── Customer ─────────
  async findAll(opts?: { search?: string; page?: number; limit?: number }) {
    const page = opts?.page ?? 1;
    const limit = opts?.limit ?? 50;
    const where: Record<string, unknown> = {};

    if (opts?.search) {
      const s = opts.search.trim();
      where.OR = [
        { fullName: { contains: s } },
        { phone: { contains: s } },
        { email: { contains: s } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.customer.findMany({
        where,
        include: { pets: true, _count: { select: { visits: true } } },
        orderBy: { updatedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.customer.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const customer = await this.prisma.customer.findUnique({
      where: { id },
      include: {
        pets: {
          include: {
            vaccinations: { orderBy: { date: 'desc' } },
            _count: { select: { visits: true } },
          },
        },
        visits: {
          include: { pet: true },
          orderBy: { date: 'desc' },
        },
      },
    });
    if (!customer) throw new NotFoundException('Müşteri bulunamadı');
    return customer;
  }

  create(data: CreateCustomerDto) {
    return this.prisma.customer.create({ data });
  }

  update(id: string, data: Partial<CreateCustomerDto>) {
    return this.prisma.customer.update({ where: { id }, data });
  }

  remove(id: string) {
    return this.prisma.customer.delete({ where: { id } });
  }

  // ───────── Pet ─────────
  createPet(data: CreatePetDto) {
    return this.prisma.pet.create({ data });
  }

  findPet(id: string) {
    return this.prisma.pet.findUnique({
      where: { id },
      include: {
        customer: true,
        vaccinations: { orderBy: { date: 'desc' } },
        visits: { orderBy: { date: 'desc' } },
      },
    });
  }

  updatePet(id: string, data: Partial<CreatePetDto>) {
    return this.prisma.pet.update({ where: { id }, data });
  }

  removePet(id: string) {
    return this.prisma.pet.delete({ where: { id } });
  }

  // ───────── Visit ─────────
  createVisit(data: CreateVisitDto) {
    return this.prisma.visit.create({ data });
  }

  updateVisit(id: string, data: Partial<CreateVisitDto>) {
    return this.prisma.visit.update({ where: { id }, data });
  }

  removeVisit(id: string) {
    return this.prisma.visit.delete({ where: { id } });
  }

  // ───────── Vaccination ─────────
  createVaccination(data: CreateVaccinationDto) {
    return this.prisma.vaccination.create({ data });
  }

  updateVaccination(id: string, data: Partial<CreateVaccinationDto>) {
    return this.prisma.vaccination.update({ where: { id }, data });
  }

  removeVaccination(id: string) {
    return this.prisma.vaccination.delete({ where: { id } });
  }
}
