import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[çÇ]/g, 'c')
    .replace(/[ğĞ]/g, 'g')
    .replace(/[ıI]/g, 'i')
    .replace(/[İ]/g, 'i')
    .replace(/[öÖ]/g, 'o')
    .replace(/[şŞ]/g, 's')
    .replace(/[üÜ]/g, 'u')
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

@Injectable()
export class ProductCategoryService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.productCategory.findMany({
      orderBy: { createdAt: 'asc' },
      include: {
        parent: { select: { id: true, name: true, slug: true } },
        children: { select: { id: true, name: true, slug: true, isActive: true } },
        _count: { select: { products: true, children: true } },
      },
    });
  }

  async findOne(id: string) {
    const cat = await this.prisma.productCategory.findUnique({ where: { id } });
    if (!cat) throw new NotFoundException('Kategori bulunamadı');
    return cat;
  }

  async create(data: { name: string; isActive?: boolean; parentId?: string | null }) {
    let parentSlug: string | null = null;

    if (data.parentId) {
      const parent = await this.prisma.productCategory.findUnique({
        where: { id: data.parentId },
      });
      if (!parent) throw new NotFoundException('Üst kategori bulunamadı');
      parentSlug = parent.slug;
    }

    const slug = parentSlug
      ? `${parentSlug}-${slugify(data.name)}`
      : slugify(data.name);

    const existing = await this.prisma.productCategory.findUnique({ where: { slug } });
    if (existing) throw new ConflictException('Bu isimde bir kategori zaten mevcut');

    return this.prisma.productCategory.create({
      data: {
        name: data.name,
        slug,
        parentId: data.parentId ?? null,
        isActive: data.isActive ?? true,
      },
    });
  }

  async update(
    id: string,
    data: { name?: string; isActive?: boolean; parentId?: string | null },
  ) {
    const current = await this.findOne(id);
    const updateData: Record<string, unknown> = { ...data };

    if (data.parentId !== undefined) {
      if (data.parentId === id) {
        throw new ConflictException('Kategori kendisini üst kategori yapamaz');
      }
    }

    if (data.name !== undefined || data.parentId !== undefined) {
      const nextName = data.name ?? current.name;
      const nextParentId =
        data.parentId !== undefined ? data.parentId : current.parentId;

      let parentSlug: string | null = null;
      if (nextParentId) {
        const parent = await this.prisma.productCategory.findUnique({
          where: { id: nextParentId },
        });
        if (!parent) throw new NotFoundException('Üst kategori bulunamadı');
        parentSlug = parent.slug;
      }

      updateData.slug = parentSlug
        ? `${parentSlug}-${slugify(nextName)}`
        : slugify(nextName);
    }

    return this.prisma.productCategory.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    const productCount = await this.prisma.product.count({ where: { categoryId: id } });
    if (productCount > 0)
      throw new ConflictException(
        'Bu kategoriye ait ürünler var, önce ürünleri silin veya taşıyın',
      );
    const childCount = await this.prisma.productCategory.count({
      where: { parentId: id },
    });
    if (childCount > 0)
      throw new ConflictException(
        'Bu kategoriye bağlı alt kategoriler var, önce onları silin veya taşıyın',
      );
    return this.prisma.productCategory.delete({ where: { id } });
  }
}
