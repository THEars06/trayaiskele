const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10);

  const user = await prisma.user.upsert({
    where: { email: 'admin@pettown.com' },
    update: {},
    create: {
      email: 'admin@pettown.com',
      password: hashedPassword,
      fullName: 'Admin',
      role: 'admin',
    },
  });

  console.log('Admin kullanıcı oluşturuldu:', user);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
