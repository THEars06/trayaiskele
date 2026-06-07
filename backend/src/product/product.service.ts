import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface CreateProductDto {
  name: string;
  description: string;
  sku?: string;
  barcode?: string;
  price: number;
  stock?: number;
  image?: string;
  brand?: string;
  weight?: string;
  petType?: string;
  isActive?: boolean;
  isFeatured?: boolean;
  showPrice?: boolean;
  categoryId: string;
}

export interface ImportProductRowDto {
  name: string;
  description?: string;
  sku?: string;
  barcode?: string;
  price: number;
  stock?: number;
  image?: string;
  brand?: string;
  weight?: string;
  petType?: string;
  isActive?: boolean;
  isFeatured?: boolean;
  categoryName: string;
  subCategoryName?: string;
  altGroupName?: string;
  categoryPath?: string;
}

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
export class ProductService {
  constructor(private prisma: PrismaService) {}

  async findAll(opts?: {
    categoryId?: string;
    brand?: string;
    search?: string;
    featured?: boolean;
    page?: number;
    limit?: number;
    isActive?: boolean;
  }) {
    const where: Record<string, unknown> = {};
    if (opts?.isActive !== undefined) where.isActive = opts.isActive;
    // isActive belirtilmezse filtreleme yapma (panel tümünü görmeli)
    if (opts?.featured) where.isFeatured = true;
    if (opts?.categoryId) where.categoryId = opts.categoryId;
    if (opts?.brand) where.brand = { contains: opts.brand };
    if (opts?.search) {
      where.OR = [
        { name: { contains: opts.search } },
        { sku: { contains: opts.search } },
        { barcode: { contains: opts.search } },
        { brand: { contains: opts.search } },
      ];
    }

    const page = opts?.page ?? 1;
    const limit = opts?.limit ?? 100;
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          category: { select: { id: true, name: true, slug: true, parentId: true } },
        },
      }),
      this.prisma.product.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });
    if (!product) throw new NotFoundException('Ürün bulunamadı');
    return product;
  }

  async create(data: CreateProductDto) {
    return this.prisma.product.create({
      data: {
        name: data.name,
        description: data.description,
        sku: data.sku ?? '',
        barcode: data.barcode ?? '',
        price: data.price,
        stock: data.stock ?? 0,
        image: data.image ?? '',
        brand: data.brand ?? '',
        weight: data.weight ?? '',
        petType: data.petType ?? '',
        isActive: data.isActive ?? true,
        isFeatured: data.isFeatured ?? false,
        showPrice: data.showPrice ?? true,
        category: { connect: { id: data.categoryId } },
      },
      include: { category: { select: { id: true, name: true } } },
    });
  }

  async update(id: string, data: Partial<CreateProductDto>) {
    await this.findOne(id);

    const {
      categoryId,
      name,
      description,
      sku,
      barcode,
      price,
      stock,
      image,
      brand,
      weight,
      petType,
      isActive,
      isFeatured,
      showPrice,
    } = data;

    const updateData: Record<string, unknown> = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (sku !== undefined) updateData.sku = sku;
    if (barcode !== undefined) updateData.barcode = barcode;
    if (price !== undefined) updateData.price = price;
    if (stock !== undefined) updateData.stock = stock;
    if (image !== undefined) updateData.image = image;
    if (brand !== undefined) updateData.brand = brand;
    if (weight !== undefined) updateData.weight = weight;
    if (petType !== undefined) updateData.petType = petType;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (isFeatured !== undefined) updateData.isFeatured = isFeatured;
    if (showPrice !== undefined) updateData.showPrice = showPrice;
    if (categoryId) updateData.category = { connect: { id: categoryId } };

    return this.prisma.product.update({
      where: { id },
      data: updateData,
      include: { category: { select: { id: true, name: true } } },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.product.delete({ where: { id } });
  }

  /**
   * Walks the path segments and creates/finds each category level.
   * Slugs are built cumulatively from names so they're readable:
   *   'PET SHOP' → 'pet-shop'
   *   'PET SHOP > KUŞ ÜRÜNLERİ' → 'pet-shop-kus-urunleri'
   */
  private async ensureCategoryPath(path: string[]) {
    let parentId: string | null = null;
    let leafId: string | null = null;
    let cumulativeSlug = '';

    for (const segment of path) {
      const cleanName = segment.trim();
      if (!cleanName) continue;

      const segSlug = slugify(cleanName);
      cumulativeSlug = cumulativeSlug ? `${cumulativeSlug}-${segSlug}` : segSlug;

      let category = await this.prisma.productCategory.findUnique({
        where: { slug: cumulativeSlug },
      });

      if (!category) {
        category = await this.prisma.productCategory.create({
          data: {
            name: cleanName,
            slug: cumulativeSlug,
            parentId,
            isActive: true,
          },
        });
      }

      parentId = category.id;
      leafId = category.id;
    }

    if (!leafId) throw new NotFoundException('Kategori yolu boş olamaz');
    return leafId;
  }

  async importProducts(rows: ImportProductRowDto[]) {
    let created = 0;
    let skipped = 0;

    for (const row of rows) {
      if (!row.name?.trim()) { skipped++; continue; }
      if (!row.categoryName && !row.categoryPath) { skipped++; continue; }

      const pathFromCategoryPath = row.categoryPath
        ?.split('>')
        .map((x) => x.trim())
        .filter(Boolean);

      const fallbackPath = [row.categoryName, row.subCategoryName, row.altGroupName]
        .filter(Boolean) as string[];

      const path =
        pathFromCategoryPath && pathFromCategoryPath.length > 0
          ? pathFromCategoryPath
          : fallbackPath;

      try {
        const categoryId = await this.ensureCategoryPath(path);

        await this.prisma.product.create({
          data: {
            name: row.name.trim(),
            description: row.description?.trim() ?? '',
            sku: row.sku?.trim() ?? '',
            barcode: row.barcode?.trim() ?? '',
            price: Number(row.price) || 0,
            stock: Number(row.stock) || 0,
            image: row.image ?? '',
            brand: row.brand ?? '',
            weight: row.weight ?? '',
            petType: row.petType ?? '',
            isActive: row.isActive ?? true,
            isFeatured: row.isFeatured ?? false,
            category: { connect: { id: categoryId } },
          },
        });

        created++;
      } catch {
        skipped++;
      }
    }

    return { created, skipped };
  }
}
