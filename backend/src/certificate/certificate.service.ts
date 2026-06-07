import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CertificateService {
  constructor(private readonly prisma: PrismaService) {}

  private normalize(row: any) {
    if (!row) return null;
    return { ...row, isActive: Boolean(row.isActive) };
  }

  async findAll() {
    const rows = await this.prisma.$queryRaw<any[]>`
      SELECT id, title, organization, year, description, image, \`order\`, isActive, createdAt, updatedAt
      FROM certificates
      ORDER BY \`order\` ASC, createdAt DESC
    `;
    return rows.map(row => this.normalize(row));
  }

  async findActive() {
    const rows = await this.prisma.$queryRaw<any[]>`
      SELECT id, title, organization, year, description, image, \`order\`, isActive, createdAt, updatedAt
      FROM certificates
      WHERE isActive = true
      ORDER BY \`order\` ASC, createdAt DESC
    `;
    return rows.map(row => this.normalize(row));
  }

  async findOne(id: string) {
    const rows = await this.prisma.$queryRaw<any[]>`
      SELECT id, title, organization, year, description, image, \`order\`, isActive, createdAt, updatedAt
      FROM certificates
      WHERE id = ${id}
      LIMIT 1
    `;
    return this.normalize(rows[0]);
  }

  async create(data: {
    title: string;
    organization?: string;
    year?: string;
    description?: string;
    image?: string;
    order?: number;
    isActive?: boolean;
  }) {
    const id = randomUUID();
    await this.prisma.$executeRaw`
      INSERT INTO certificates (id, title, organization, year, description, image, \`order\`, isActive, createdAt, updatedAt)
      VALUES (
        ${id},
        ${data.title ?? ''},
        ${data.organization ?? ''},
        ${data.year ?? ''},
        ${data.description ?? ''},
        ${data.image ?? ''},
        ${data.order ?? 0},
        ${data.isActive ?? true},
        NOW(),
        NOW()
      )
    `;
    return this.findOne(id);
  }

  async update(
    id: string,
    data: Partial<{
      title: string;
      organization: string;
      year: string;
      description: string;
      image: string;
      order: number;
      isActive: boolean;
    }>,
  ) {
    const exists = await this.findOne(id);
    if (!exists) throw new NotFoundException('Sertifika bulunamadı');
    await this.prisma.$executeRaw`
      UPDATE certificates
      SET
        title = ${data.title ?? exists.title},
        organization = ${data.organization ?? exists.organization},
        year = ${data.year ?? exists.year},
        description = ${data.description ?? exists.description},
        image = ${data.image ?? exists.image},
        \`order\` = ${data.order ?? exists.order},
        isActive = ${data.isActive ?? exists.isActive},
        updatedAt = NOW()
      WHERE id = ${id}
    `;
    return this.findOne(id);
  }

  async remove(id: string) {
    const exists = await this.findOne(id);
    if (!exists) throw new NotFoundException('Sertifika bulunamadı');
    return this.prisma.$executeRaw`DELETE FROM certificates WHERE id = ${id}`;
  }
}
