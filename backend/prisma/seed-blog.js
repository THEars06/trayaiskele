/**
 * Blog yazılarını ekler/günceller (slug'a göre upsert — tekrar çalıştırılabilir).
 * Kullanım:  cd backend && node prisma/seed-blog.js
 * Not: Panelden sonradan düzenlenen yazıların üzerine yazmamak için varsayılan olarak
 * mevcut yazılar GÜNCELLENMEZ. Tümünü yeniden yazmak için: node prisma/seed-blog.js --force
 */
const { PrismaClient } = require('@prisma/client');
const posts = require('./blog-posts');

const prisma = new PrismaClient();
const force = process.argv.includes('--force');

async function main() {
  let created = 0;
  let updated = 0;
  let skipped = 0;
  for (const p of posts) {
    const data = {
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt,
      content: p.content,
      image: p.image,
      coverAlt: p.coverAlt,
      metaTitle: p.metaTitle,
      metaDescription: p.metaDescription,
      media: '[]',
      date: '',
      isActive: true,
      publishedAt: new Date(p.publishedAt),
    };
    const existing = await prisma.blogPost.findUnique({ where: { slug: p.slug } });
    if (!existing) {
      await prisma.blogPost.create({ data });
      created++;
    } else if (force) {
      await prisma.blogPost.update({ where: { slug: p.slug }, data });
      updated++;
    } else {
      skipped++;
    }
  }
  console.log(`Blog seed: ${created} eklendi, ${updated} güncellendi, ${skipped} atlandı (toplam ${posts.length}).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
