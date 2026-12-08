import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { slugify } from './slug.util';

const IMAGE_OK = /^(\/uploads\/|\/iskele\/|\/img\/|https?:\/\/)/;

function wordCount(text: string) {
  return (text || '').trim().split(/\s+/).filter(Boolean).length;
}

function stripMarkdown(text: string) {
  return (text || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

@Injectable()
export class BlogService {
  constructor(private prisma: PrismaService) {}

  /** Yayın koşulu: aktif + yayın tarihi gelmiş. */
  private publicWhere() {
    return {
      isActive: true,
      OR: [{ publishedAt: null }, { publishedAt: { lte: new Date() } }],
    };
  }

  private normalize(row: any, withContent = true) {
    if (!row) return null;
    const { content, media, ...rest } = row;
    const readingMinutes = Math.max(1, Math.round(wordCount(content) / 200));
    return {
      ...rest,
      published: Boolean(row.isActive),
      coverImage: row.image || '',
      readingMinutes,
      wordCount: wordCount(content),
      ...(withContent ? { content } : {}),
    };
  }

  /** Ziyaretçi listesi: yalnızca yayında olanlar, içerik metni olmadan. */
  async findPublic() {
    const rows = await this.prisma.blogPost.findMany({
      where: this.publicWhere(),
      orderBy: [{ publishedAt: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'desc' }],
    });
    return rows.map((r) => this.normalize(r, false));
  }

  async findPublicBySlug(slug: string) {
    const row = await this.prisma.blogPost.findFirst({ where: { slug, ...this.publicWhere() } });
    if (!row) throw new NotFoundException('Yazı bulunamadı');
    return this.normalize(row, true);
  }

  // ---- Yönetim (JWT) ----
  async findAllAdmin() {
    const rows = await this.prisma.blogPost.findMany({
      orderBy: [{ createdAt: 'desc' }],
    });
    return rows.map((r) => this.normalize(r, false));
  }

  async findOneAdmin(id: string) {
    const row = await this.prisma.blogPost.findUnique({ where: { id } });
    if (!row) throw new NotFoundException('Yazı bulunamadı');
    return this.normalize(row, true);
  }

  private async uniqueSlug(base: string, ignoreId?: string) {
    const root = slugify(base) || 'yazi';
    let slug = root;
    let n = 2;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const hit = await this.prisma.blogPost.findUnique({ where: { slug } });
      if (!hit || hit.id === ignoreId) return slug;
      slug = `${root}-${n++}`;
    }
  }

  private clean(data: any) {
    const out: any = {};
    if (data.title !== undefined) out.title = String(data.title).trim().slice(0, 190);
    if (data.excerpt !== undefined) out.excerpt = String(data.excerpt).trim().slice(0, 1000);
    if (data.content !== undefined) out.content = String(data.content).slice(0, 300000);
    const cover = data.coverImage ?? data.image;
    if (cover !== undefined) {
      const c = String(cover || '').trim();
      out.image = c && IMAGE_OK.test(c) ? c.slice(0, 500) : '';
    }
    if (data.coverAlt !== undefined) out.coverAlt = String(data.coverAlt).trim().slice(0, 500);
    if (data.metaTitle !== undefined) out.metaTitle = String(data.metaTitle).trim().slice(0, 255);
    if (data.metaDescription !== undefined) out.metaDescription = String(data.metaDescription).trim().slice(0, 500);
    const pub = data.published ?? data.isActive;
    if (pub !== undefined) out.isActive = Boolean(pub);
    if (data.sortOrder !== undefined) out.sortOrder = Number(data.sortOrder) || 0;
    if (data.publishedAt !== undefined) {
      if (!data.publishedAt) out.publishedAt = null;
      else {
        const d = new Date(data.publishedAt);
        if (!isNaN(d.getTime())) out.publishedAt = d;
      }
    }
    return out;
  }

  async create(data: any) {
    const c = this.clean(data || {});
    if (!c.title) throw new BadRequestException('Başlık zorunludur');
    const slug = await this.uniqueSlug(data.slug ? String(data.slug) : c.title);
    const isActive = c.isActive ?? false;
    const content = c.content ?? '';
    const row = await this.prisma.blogPost.create({
      data: {
        title: c.title,
        slug,
        excerpt: c.excerpt || stripMarkdown(content).slice(0, 180),
        content,
        image: c.image ?? '',
        coverAlt: c.coverAlt ?? '',
        metaTitle: c.metaTitle ?? '',
        metaDescription: c.metaDescription ?? '',
        media: '[]',
        date: '',
        isActive,
        sortOrder: c.sortOrder ?? 0,
        publishedAt: c.publishedAt !== undefined ? c.publishedAt : isActive ? new Date() : null,
      },
    });
    return this.normalize(row, true);
  }

  async update(id: string, data: any) {
    const current = await this.prisma.blogPost.findUnique({ where: { id } });
    if (!current) throw new NotFoundException('Yazı bulunamadı');
    const c = this.clean(data || {});
    if (c.title !== undefined && !c.title) throw new BadRequestException('Başlık boş olamaz');
    const patch: any = { ...c };
    if (data.slug !== undefined && String(data.slug).trim()) {
      patch.slug = await this.uniqueSlug(String(data.slug), id);
    }
    // İlk kez yayına alınırken yayın tarihi yoksa şimdi olarak ayarla
    if (c.isActive === true && !current.publishedAt && patch.publishedAt === undefined) {
      patch.publishedAt = new Date();
    }
    const row = await this.prisma.blogPost.update({ where: { id }, data: patch });
    return this.normalize(row, true);
  }

  async delete(id: string) {
    const current = await this.prisma.blogPost.findUnique({ where: { id } });
    if (!current) throw new NotFoundException('Yazı bulunamadı');
    await this.prisma.blogPost.delete({ where: { id } });
    return { success: true };
  }
}
