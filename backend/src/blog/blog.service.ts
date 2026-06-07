import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BlogService {
  constructor(private prisma: PrismaService) {}

  private parseMedia(media: unknown) {
    if (Array.isArray(media)) return media;
    if (typeof media !== 'string' || !media.trim()) return [];
    try {
      const parsed = JSON.parse(media);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private serializeMedia(media: unknown) {
    return JSON.stringify(this.parseMedia(media));
  }

  private normalizePost(row: any) {
    if (!row) return null;
    const media = this.parseMedia(row.media);
    return {
      ...row,
      isActive: Boolean(row.isActive),
      media,
      image: row.image || media[0]?.url || '',
    };
  }

  async findAll() {
    const rows = await this.prisma.$queryRaw<any[]>`
      SELECT id, title, excerpt, content, image, media, date, isActive, createdAt, updatedAt
      FROM blog_posts
      ORDER BY createdAt DESC
    `;
    return rows.map(row => this.normalizePost(row));
  }

  async findOne(id: string) {
    const rows = await this.prisma.$queryRaw<any[]>`
      SELECT id, title, excerpt, content, image, media, date, isActive, createdAt, updatedAt
      FROM blog_posts
      WHERE id = ${id}
      LIMIT 1
    `;
    return this.normalizePost(rows[0]);
  }

  async create(data: any) {
    const id = randomUUID();
    const media = this.parseMedia(data.media);
    const image = data.image || media[0]?.url || '';

    await this.prisma.$executeRaw`
      INSERT INTO blog_posts (id, title, excerpt, content, image, media, date, isActive, createdAt, updatedAt)
      VALUES (
        ${id},
        ${data.title ?? ''},
        ${data.excerpt ?? ''},
        ${data.content ?? ''},
        ${image},
        ${this.serializeMedia(media)},
        ${data.date ?? ''},
        ${data.isActive ?? true},
        NOW(),
        NOW()
      )
    `;

    return this.findOne(id);
  }

  async update(id: string, data: any) {
    const current = await this.findOne(id);
    if (!current) return null;

    const media = data.media === undefined ? current.media : this.parseMedia(data.media);
    const image = data.image ?? current.image ?? media[0]?.url ?? '';

    await this.prisma.$executeRaw`
      UPDATE blog_posts
      SET
        title = ${data.title ?? current.title},
        excerpt = ${data.excerpt ?? current.excerpt},
        content = ${data.content ?? current.content},
        image = ${image},
        media = ${this.serializeMedia(media)},
        date = ${data.date ?? current.date},
        isActive = ${data.isActive ?? current.isActive},
        updatedAt = NOW()
      WHERE id = ${id}
    `;

    return this.findOne(id);
  }

  delete(id: string) {
    return this.prisma.$executeRaw`DELETE FROM blog_posts WHERE id = ${id}`;
  }
}
