import { Injectable } from '@nestjs/common';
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
    const rows = await this.prisma.blogPost.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return rows.map((row) => this.normalizePost(row));
  }

  async findOne(id: string) {
    const row = await this.prisma.blogPost.findUnique({ where: { id } });
    return this.normalizePost(row);
  }

  async create(data: any) {
    const media = this.parseMedia(data.media);
    const image = data.image || media[0]?.url || '';

    const row = await this.prisma.blogPost.create({
      data: {
        title: data.title ?? '',
        excerpt: data.excerpt ?? '',
        content: data.content ?? '',
        image,
        media: this.serializeMedia(media),
        date: data.date ?? '',
        isActive: data.isActive ?? true,
      },
    });

    return this.normalizePost(row);
  }

  async update(id: string, data: any) {
    const current = await this.findOne(id);
    if (!current) return null;

    const media = data.media === undefined ? current.media : this.parseMedia(data.media);
    const image = data.image ?? current.image ?? media[0]?.url ?? '';

    const row = await this.prisma.blogPost.update({
      where: { id },
      data: {
        title: data.title ?? current.title,
        excerpt: data.excerpt ?? current.excerpt,
        content: data.content ?? current.content,
        image,
        media: this.serializeMedia(media),
        date: data.date ?? current.date,
        isActive: data.isActive ?? current.isActive,
      },
    });

    return this.normalizePost(row);
  }

  delete(id: string) {
    return this.prisma.blogPost.delete({ where: { id } });
  }
}
