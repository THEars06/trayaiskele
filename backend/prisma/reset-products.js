const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Ürünler siliniyor...');
  const deletedProducts = await prisma.product.deleteMany({});
  console.log(`  ${deletedProducts.count} ürün silindi.`);

  console.log('Kategoriler siliniyor...');
  const deletedCats = await prisma.productCategory.deleteMany({});
  console.log(`  ${deletedCats.count} kategori silindi.`);

  console.log('Tamamlandı. Tablo temizlendi.');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
