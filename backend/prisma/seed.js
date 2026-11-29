const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  const hashedPassword = await bcrypt.hash('admin123', 10);

  // Admin kullanıcıları (hem yeni kurumsal e-posta hem mevcut hesap erişimi)
  await prisma.user.upsert({
    where: { email: 'admin@trakyaiskelemetal.com' },
    update: {},
    create: {
      email: 'admin@trakyaiskelemetal.com',
      password: hashedPassword,
      fullName: 'Trakya İskele Yönetici',
      role: 'admin',
    },
  });

  await prisma.user.upsert({
    where: { email: 'admin@pettown.com' },
    update: { fullName: 'Trakya İskele Yönetici' },
    create: {
      email: 'admin@pettown.com',
      password: hashedPassword,
      fullName: 'Trakya İskele Yönetici',
      role: 'admin',
    },
  });

  // Ana Sayfa Bölümleri
  const homeSections = [
    { component: 'Hero', title: 'Hero Vitrin', order: 1, isActive: true },
    { component: 'Services', title: 'Sistemler & Hizmetler', order: 2, isActive: true },
    { component: 'Calculator', title: 'İskele Hesaplama', order: 3, isActive: true },
    { component: 'About', title: 'Kurumsal / Hakkımızda', order: 4, isActive: true },
    { component: 'Faq', title: 'Sıkça Sorulan Sorular', order: 5, isActive: true },
    { component: 'Testimonials', title: 'Referans & Yorumlar', order: 6, isActive: true },
    { component: 'Contact', title: 'Teklif & İletişim', order: 7, isActive: true },
    { component: 'Blog', title: 'Blog', order: 8, isActive: false },
    { component: 'Team', title: 'Ekibimiz', order: 9, isActive: false },
  ];

  for (const sec of homeSections) {
    await prisma.homeSection.upsert({
      where: { component: sec.component },
      update: { title: sec.title, order: sec.order, isActive: sec.isActive },
      create: sec,
    });
  }

  // Hero Kartları
  await prisma.heroItem.deleteMany();
  await prisma.heroItem.createMany({
    data: [
      { title: 'Güvenlikli Dış Cephe İskelesi', bgImage: '/img/scaffolding-facade.jpg', href: '#services', order: 1, isActive: true },
      { title: 'Kalıp Altı Ağır Yük İskelesi', bgImage: '/img/scaffolding-shoring.jpg', href: '#services', order: 2, isActive: true },
      { title: 'Flanşlı (Ringlock) İskele Sistemleri', bgImage: '/img/scaffolding-ringlock.jpg', href: '#services', order: 3, isActive: true },
    ],
  });

  // Sistemler & Hizmetler
  await prisma.service.deleteMany();
  await prisma.service.createMany({
    data: [
      {
        title: 'Güvenlikli Dış Cephe İskelesi (H Tipi)',
        description: 'TS EN 12810 belgeli, hızlı kurulumlu, çift korkuluklu ve çelik yürüme platformlu dış cephe çalışma iskelesi kiralama.',
        image: '/img/scaffolding-facade.jpg',
        order: 1,
        isActive: true,
      },
      {
        title: 'Flanşlı (Ringlock) İskele Sistemleri',
        description: 'Endüstriyel tesisler, rafineriler ve karmaşık mimari cepheler için çok yönlü bağlantı imkanı sunan modüler flanşlı iskele.',
        image: '/img/scaffolding-ringlock.jpg',
        order: 2,
        isActive: true,
      },
      {
        title: 'Kalıp Altı Ağır Yük İskelesi',
        description: 'Köprü, viyadük, yüksek tavanlı döşeme ve kiriş betonları için yüksek taşıma kapasiteli kalıp altı taşıyıcı iskele sistemleri.',
        image: '/img/scaffolding-shoring.jpg',
        order: 3,
        isActive: true,
      },
      {
        title: 'Teleskopik Dikme & Kiriş Sistemleri',
        description: 'Farklı kat yüksekliklerine kolayca ayarlanabilen galvanizli teleskopik dikmeler ve H20 ahşap kiriş kiralama çözümleri.',
        image: '/img/scaffolding-props.jpg',
        order: 4,
        isActive: true,
      },
      {
        title: 'Mobil Tekerlekli İskele Kiralama',
        description: 'İç ve dış mekan bakım, montaj ve tesisat işleri için kilitlenebilir tekerlekli, pratik ve güvenli mobil çalışma kuleleri.',
        image: '/img/scaffolding-mobile.jpg',
        order: 5,
        isActive: true,
      },
      {
        title: 'Kurulum, Söküm & Mühendislik Desteği',
        description: 'Mesleki yeterlilik belgeli saha ekiplerimizle proje çizimi, statik hesap, nakliye, montaj ve demontaj hizmetleri.',
        image: '/img/scaffolding-about.jpg',
        order: 6,
        isActive: true,
      },
    ],
  });

  // Hakkımızda İstatistikleri
  await prisma.aboutStat.deleteMany();
  await prisma.aboutStat.createMany({
    data: [
      { number: '15+', label: 'Yıllık Tecrübe', order: 1 },
      { number: '500+', label: 'Tamamlanan Proje', order: 2 },
      { number: '100K+ m²', label: 'İskele Stoğu', order: 3 },
      { number: '%100', label: 'İş Güvenliği', order: 4 },
    ],
  });

  // Hakkımızda Özellikleri
  await prisma.aboutFeature.deleteMany();
  await prisma.aboutFeature.createMany({
    data: [
      { title: 'TSE & EN Sertifikalı Malzeme', description: 'Sıcak daldırma galvanizli, yüksek dayanımlı ve periyodik bakımlı iskele ekipmanları', order: 1 },
      { title: 'Hızlı Lojistik & Zamanında Teslim', description: 'Geniş stok kapasitemiz ve kendi araç filomuzla şantiyenize kesintisiz sevkiyat', order: 2 },
      { title: 'Uzman Kurulum & Söküm Ekibi', description: 'MYK belgeli montaj ustaları ile hızlı, eksiksiz ve güvenli kurulum hizmeti', order: 3 },
      { title: 'Esnek Kiralama Modelleri', description: 'Günlük, haftalık ve aylık şantiye planına özel ekonomik kiralama seçenekleri', order: 4 },
    ],
  });

  // SSS
  await prisma.faqItem.deleteMany();
  await prisma.faqItem.createMany({
    data: [
      {
        question: 'İskele kiralama süresi en az ne kadar olabilir?',
        answer: 'Projenizin ihtiyacına göre haftalık, aylık veya uzun dönemli kiralama seçenekleri sunuyoruz. Kiralama süresi şantiye programınıza göre esnek şekilde uzatılabilir.',
        order: 1,
        isActive: true,
      },
      {
        question: 'Kurulum, söküm ve nakliye hizmetini siz mi sağlıyorsunuz?',
        answer: 'Evet. İsteğe bağlı olarak kendi araç filomuzla şantiyenize sevkiyat yapıyor, MYK belgeli uzman ekiplerimizle güvenli kurulum ve iş bitiminde söküm işlemlerini eksiksiz tamamlıyoruz.',
        order: 2,
        isActive: true,
      },
      {
        question: 'İskele sistemleriniz TSE ve iş güvenliği standartlarına uygun mu?',
        answer: 'Tüm dış cephe, flanşlı ve kalıp altı iskele sistemlerimiz TS EN 12810 ve TS EN 12811 standartlarına uygun, sıcak daldırma galvanizli ve sertifikalı ekipmanlardan oluşmaktadır.',
        order: 3,
        isActive: true,
      },
      {
        question: 'Fiyat teklifi almak için hangi bilgileri paylaşmalıyım?',
        answer: 'Cephe uzunluğu, çalışma yüksekliği, proje konumu ve tahmini kiralama süresini bizimle paylaşmanız yeterlidir. Mühendislik ekibimiz aynı gün içinde detaylı metraj ve teklif hazırlar.',
        order: 4,
        isActive: true,
      },
      {
        question: 'Hangi bölgelere hizmet veriyorsunuz?',
        answer: 'Başta Tekirdağ, Çorlu, Çerkezköy, Edirne ve Kırklareli olmak üzere tüm Trakya ve Marmara Bölgesi genelinde hızlı sevkiyat ve saha desteği sağlıyoruz.',
        order: 5,
        isActive: true,
      },
    ],
  });

  // Referans & Yorumlar
  await prisma.testimonial.deleteMany();
  await prisma.testimonial.createMany({
    data: [
      {
        name: 'Murat Kaya',
        petName: 'Çorlu OSB Fabrika Projesi',
        petType: 'Kaya İnşaat',
        rating: 5,
        text: 'Trakya İskele Metal ile 12.000 m² dış cephe iskele kiralaması yaptık. Sevkiyat, kurulum hızı ve iş güvenliği disiplini kusursuzdu.',
        order: 1,
        isActive: true,
      },
      {
        name: 'Selim Arslan',
        petName: 'Tekirdağ Konut Sitesi',
        petType: 'Arslan Yapı',
        rating: 5,
        text: 'Malzemelerin tamamı galvanizli ve TSE belgeli. Şantiye denetimlerinden hiçbir eksik çıkmadan geçtik, tüm projelerimizde ilk tercihimiz.',
        order: 2,
        isActive: true,
      },
      {
        name: 'Hakan Demirtaş',
        petName: 'Çerkezköy Lojistik Merkezi',
        petType: 'Demirtaş Mühendislik',
        rating: 5,
        text: 'Kalıp altı ağır yük iskelesi ve mühendislik projelendirme desteğinde çok hızlı çözümler sundular. Kesinlikle tavsiye ediyorum.',
        order: 3,
        isActive: true,
      },
    ],
  });

  // İletişim & İçerik Ayarları
  const contactEntries = [
    ['phone', '+90 500 000 00 00'],
    ['email', 'info@trakyaiskelemetal.com'],
    ['address', 'Organize Sanayi Bölgesi, Trakya / Tekirdağ'],
    ['mondayHours', '08:00 - 18:30'],
    ['tuesdayHours', '08:00 - 18:30'],
    ['wednesdayHours', '08:00 - 18:30'],
    ['thursdayHours', '08:00 - 18:30'],
    ['fridayHours', '08:00 - 18:30'],
    ['saturdayHours', '08:30 - 15:00'],
    ['sundayHours', 'Kapalı'],
    ['hero.bannerImage', '/img/scaffolding-banner.jpg'],
    ['hero.bannerTitle', 'Yükseklerde Maksimum Güvenlik,'],
    ['hero.bannerHighlight', 'Güçlü İskele Sistemleri'],
    ['hero.bannerDescription', 'Dış cephe, flanşlı ve kalıp altı iskele kiralama süreçlerinizde uluslararası standartlarda malzeme, hızlı lojistik ve uzman kurulum kadrosuyla projelerinize değer katıyoruz.'],
    ['about.heroTitle', 'Neden Trakya İskele Metal?'],
    ['about.heroDescription', 'İnşaat ve endüstri projelerinde iş güvenliğini en üst seviyeye taşıyan, TS EN 12810 / 12811 standartlarına uygun galvanizli iskele sistemlerimizle Trakya ve Marmara genelinde çözüm ortağınızız.'],
    ['about.heroImage', '/img/scaffolding-about.jpg'],
    ['services.title', 'İskele & Kalıp Kiralama Sistemlerimiz'],
    ['services.subtitle', 'TRAKYA İSKELE METAL olarak konut, ticari yapı ve endüstriyel projeleriniz için sertifikalı, güvenli ve ekonomik iskele kiralama çözümleri sunuyoruz.'],
    ['footer.brandText', 'TRAKYA İSKELE METAL; TS EN 12810 / 12811 sertifikalı güvenlikli dış cephe, flanşlı ve kalıp altı iskele kiralama çözümleriyle projelerinizin güvenilir çözüm ortağıdır.'],
    ['footer.showContact', 'true'],
    ['footer.showServices', 'true'],
  ];

  for (const [key, value] of contactEntries) {
    await prisma.contactInfo.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  // Site Ayarları (WhatsApp Widget)
  const siteSettings = [
    ['business_name', 'TRAKYA İSKELE METAL'],
    ['wp_welcome_messages', 'Merhaba! İskele kiralama ve proje teklifi için bilgilerinizi bırakın, hemen dönüş yapalım.'],
    ['wp_message', 'Merhaba! İskele kiralama hakkında bilgi almak istiyorum.\nAd: {name}\nTelefon: {phone}\nKonu: {service}\nMesaj: {note}'],
  ];

  for (const [key, value] of siteSettings) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }

  console.log('TRAKYA İSKELE METAL veritabanı başlangıç verileri başarıyla yüklendi.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
