import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async create(data: {
    email: string;
    password: string;
    fullName: string;
    role?: string;
  }) {
    const email = data.email?.trim().toLowerCase();
    if (!email || !data.password || !data.fullName?.trim()) {
      throw new BadRequestException('E-posta, şifre ve ad soyad zorunludur');
    }

    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('Bu e-posta zaten kayıtlı');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = await this.prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        fullName: data.fullName.trim(),
        role: data.role || 'admin',
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user;
  }

  async update(
    id: string,
    data: {
      email?: string;
      password?: string;
      fullName?: string;
      role?: string;
      isActive?: boolean;
    },
  ) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');

    if (data.email) {
      const email = data.email.trim().toLowerCase();
      const duplicate = await this.prisma.user.findFirst({
        where: { email, NOT: { id } },
      });
      if (duplicate) throw new ConflictException('Bu e-posta zaten kayıtlı');
    }

    const updateData: Record<string, unknown> = {};
    if (data.email) updateData.email = data.email.trim().toLowerCase();
    if (data.fullName) updateData.fullName = data.fullName.trim();
    if (data.role) updateData.role = data.role;
    if (typeof data.isActive === 'boolean') updateData.isActive = data.isActive;
    if (data.password) {
      updateData.password = await bcrypt.hash(data.password, 10);
    }

    return this.prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async remove(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('Kullanıcı bulunamadı');
    await this.prisma.user.delete({ where: { id } });
    return { message: 'Kullanıcı silindi' };
  }
}
