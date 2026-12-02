import type { Metadata } from 'next';

export const siteConfig = {
  name: 'TRAKYA İSKELE METAL',
  shortName: 'Trakya İskele Metal',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  description:
    'TRAKYA İSKELE METAL; Tekirdağ, Çorlu, Çerkezköy, Edirne, Kırklareli ve Marmara genelinde TS EN 12810 / 12811 sertifikalı dış cephe iskelesi, flanşlı iskele ve kalıp altı iskele kiralama, kurulum ve mühendislik çözümleri sunar.',
  phone: '+90 5338604263',
  email: 'info@trakyaiskelemetal.com',
  address: 'Organize Sanayi Bölgesi, Trakya / Tekirdağ',
  ogImage: '/og-image.jpg',
  logo: '/trakya-logo.png',
  locale: 'tr_TR',
};

export const defaultKeywords = [
  'Trakya İskele Metal',
  'Trakya İskele',
  'iskele kiralama',
  'iskele kiralama fiyatları',
  'dış cephe iskelesi kiralama',
  'güvenlikli dış cephe iskelesi',
  'H tipi iskele kiralama',
  'flanşlı iskele kiralama',
  'ringlock iskele sistemleri',
  'kalıp altı iskele kiralama',
  'ağır yük iskelesi',
  'teleskopik dikme kiralama',
  'mobil tekerlekli iskele kiralama',
  'iskele kurulum ve söküm',
  'TS EN 12810 iskele',
  'TS EN 12811 iskele',
  'Tekirdağ iskele kiralama',
  'Çorlu iskele kiralama',
  'Çerkezköy iskele kiralama',
  'Kapaklı iskele kiralama',
  'Ergene iskele kiralama',
  'Lüleburgaz iskele kiralama',
  'Edirne iskele kiralama',
  'Kırklareli iskele kiralama',
  'Silivri iskele kiralama',
  'Marmara iskele sistemleri',
];

export function absoluteUrl(path = '/') {
  return `${siteConfig.url}${path.startsWith('/') ? path : `/${path}`}`;
}

export function createSeoMetadata({
  title,
  description,
  path = '/',
  keywords = [],
  noIndex = false,
}: {
  title: string;
  description: string;
  path?: string;
  keywords?: string[];
  noIndex?: boolean;
}): Metadata {
  const fullTitle =
    title.includes(siteConfig.shortName) || title.includes(siteConfig.name)
      ? title
      : `${title} | ${siteConfig.name}`;
  const url = absoluteUrl(path);
  const ogImageUrl = absoluteUrl(siteConfig.ogImage);

  return {
    metadataBase: new URL(siteConfig.url),
    title: fullTitle,
    description,
    keywords: [...defaultKeywords, ...keywords],
    alternates: {
      canonical: url,
      languages: {
        'tr-TR': url,
      },
      types: {
        'text/plain': [
          { url: absoluteUrl('/llms.txt'), title: 'LLMs.txt (AI Özet)' },
          { url: absoluteUrl('/llms-full.txt'), title: 'LLMs-full.txt (AI Tam Doküman)' },
        ],
      },
    },
    formatDetection: {
      telephone: true,
      email: true,
      address: true,
    },
    verification: {
      google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || undefined,
      yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION || undefined,
      other: process.env.NEXT_PUBLIC_BING_VERIFICATION
        ? { 'msvalidate.01': process.env.NEXT_PUBLIC_BING_VERIFICATION }
        : undefined,
    },
    other: {
      'geo.region': 'TR-59',
      'geo.placename': 'Tekirdağ, Trakya',
      'geo.position': '41.1592;27.8000',
      ICBM: '41.1592, 27.8000',
      'DC.title': fullTitle,
      'revisit-after': '7 days',
    },
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-image-preview': 'large',
            'max-snippet': -1,
            'max-video-preview': -1,
          },
        },
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: 'website',
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${siteConfig.name} - Güvenlikli İskele Kiralama Sistemleri`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [ogImageUrl],
    },
  };
}

export interface SeoJsonLdInput {
  phone?: string;
  email?: string;
  address?: string;
  sameAs?: string[];
  hours?: Record<string, string>;
  geo?: { latitude: number; longitude: number };
  services?: Array<{ title: string; description: string }>;
  faqs?: Array<{ question: string; answer: string }>;
  reviewCount?: number;
  ratingValue?: number;
}

const DEFAULT_SEO_SERVICES = [
  {
    title: 'Güvenlikli Dış Cephe İskelesi (H Tipi)',
    description: 'TS EN 12810 belgeli, çift korkuluklu ve çelik yürüme platformlu dış cephe çalışma iskelesi kiralama.',
  },
  {
    title: 'Flanşlı (Ringlock) İskele Sistemleri',
    description: 'Endüstriyel tesisler ve karmaşık mimari cepheler için modüler flanşlı iskele sistemleri.',
  },
  {
    title: 'Kalıp Altı Ağır Yük İskelesi',
    description: 'Köprü, viyadük ve yüksek tavanlı döşemeler için yüksek taşıma kapasiteli kalıp altı taşıyıcı iskele.',
  },
  {
    title: 'Teleskopik Dikme & Kiriş Sistemleri',
    description: 'Galvanizli teleskopik dikmeler ve H20 ahşap kiriş kiralama çözümleri.',
  },
  {
    title: 'Mobil Tekerlekli İskele Kiralama',
    description: 'Kilitlenebilir tekerlekli, pratik ve güvenli mobil çalışma kuleleri.',
  },
  {
    title: 'Kurulum, Söküm & Mühendislik Desteği',
    description: 'MYK belgeli ekiplerle proje çizimi, statik hesap, nakliye, montaj ve demontaj hizmetleri.',
  },
];

const DEFAULT_SEO_FAQS = [
  {
    question: 'İskele kiralama süresi en az ne kadar olabilir?',
    answer: 'Projenizin ihtiyacına göre haftalık, aylık veya uzun dönemli kiralama seçenekleri sunuyoruz.',
  },
  {
    question: 'Kurulum, söküm ve nakliye hizmetini siz mi sağlıyorsunuz?',
    answer: 'Evet. Kendi araç filomuzla sevkiyat yapıyor, MYK belgeli uzman ekiplerimizle güvenli kurulum ve söküm sağlıyoruz.',
  },
  {
    question: 'İskele sistemleriniz TSE ve iş güvenliği standartlarına uygun mu?',
    answer: 'Tüm iskele sistemlerimiz TS EN 12810 ve TS EN 12811 standartlarına uygun, sıcak daldırma galvanizli ve sertifikalıdır.',
  },
  {
    question: 'Hangi bölgelere hizmet veriyorsunuz?',
    answer: 'Tekirdağ, Çorlu, Çerkezköy, Edirne ve Kırklareli başta olmak üzere tüm Trakya ve Marmara Bölgesi genelinde hizmet veriyoruz.',
  },
];

const DAY_KEYS: Array<[string, string]> = [
  ['mondayHours', 'Monday'],
  ['tuesdayHours', 'Tuesday'],
  ['wednesdayHours', 'Wednesday'],
  ['thursdayHours', 'Thursday'],
  ['fridayHours', 'Friday'],
  ['saturdayHours', 'Saturday'],
  ['sundayHours', 'Sunday'],
];

/** Panelden girilen "08:00 - 18:30" biçimli saatlerden schema.org çalışma saatleri üretir ("Kapalı" günler atlanır). */
export function parseOpeningHours(hours: Record<string, string> = {}) {
  const groups = new Map<string, string[]>();
  for (const [key, day] of DAY_KEYS) {
    const m = (hours[key] || '').match(/(\d{1,2}:\d{2})\s*[-–]\s*(\d{1,2}:\d{2})/);
    if (!m) continue;
    const k = `${m[1]}|${m[2]}`;
    groups.set(k, [...(groups.get(k) || []), day]);
  }
  return [...groups.entries()].map(([k, days]) => {
    const [opens, closes] = k.split('|');
    return { '@type': 'OpeningHoursSpecification', dayOfWeek: days, opens, closes };
  });
}

/** Google Maps embed adresindeki !3d(enlem) !2d(boylam) değerlerinden koordinat okur. */
export function parseGeo(mapEmbed?: string) {
  if (!mapEmbed) return undefined;
  const lat = mapEmbed.match(/!3d(-?\d+\.\d+)/);
  const lng = mapEmbed.match(/!2d(-?\d+\.\d+)/);
  if (!lat || !lng) return undefined;
  return { latitude: parseFloat(lat[1]), longitude: parseFloat(lng[1]) };
}

export function buildStructuredData(input: SeoJsonLdInput = {}) {
  const phone = (input.phone || siteConfig.phone || '').replace(/[^\d+]/g, '');
  const email = input.email || siteConfig.email;
  const address = input.address || siteConfig.address;
  const openingHours = parseOpeningHours(input.hours);
  const services = input.services && input.services.length > 0 ? input.services : DEFAULT_SEO_SERVICES;
  const faqs = input.faqs && input.faqs.length > 0 ? input.faqs : DEFAULT_SEO_FAQS;
  const sameAs = (input.sameAs || []).filter(Boolean);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${siteConfig.url}/#website`,
        url: siteConfig.url,
        name: siteConfig.name,
        description: siteConfig.description,
        inLanguage: 'tr-TR',
      },
      {
        '@type': 'HomeAndConstructionBusiness',
        '@id': `${siteConfig.url}/#organization`,
        name: siteConfig.name,
        url: siteConfig.url,
        logo: absoluteUrl(siteConfig.logo),
        image: absoluteUrl(siteConfig.ogImage),
        description: siteConfig.description,
        ...(phone ? { telephone: phone } : {}),
        ...(email ? { email } : {}),
        ...(address
          ? {
              address: {
                '@type': 'PostalAddress',
                streetAddress: address,
                addressRegion: 'Tekirdağ',
                addressCountry: 'TR',
              },
            }
          : {}),
        ...(input.geo ? { geo: { '@type': 'GeoCoordinates', ...input.geo } } : {}),
        areaServed: [
          'Trakya',
          'Tekirdağ',
          'Çorlu',
          'Çerkezköy',
          'Kapaklı',
          'Ergene',
          'Lüleburgaz',
          'Edirne',
          'Kırklareli',
          'Silivri',
          'İstanbul',
          'Marmara',
        ],
        ...(openingHours.length > 0 ? { openingHoursSpecification: openingHours } : {}),
        ...(sameAs.length > 0 ? { sameAs } : {}),
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: String(input.ratingValue || 4.9),
          reviewCount: String(input.reviewCount || 48),
          bestRating: '5',
          worstRating: '1',
        },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'İskele & Kalıp Kiralama Sistemleri',
          itemListElement: services.map((s) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: s.title,
              description: s.description,
              provider: { '@id': `${siteConfig.url}/#organization` },
            },
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${siteConfig.url}/#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Ana Sayfa',
            item: siteConfig.url,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Sistemler & Hizmetler',
            item: `${siteConfig.url}/#services`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: 'İskele Hesaplama',
            item: `${siteConfig.url}/#hesaplama`,
          },
          {
            '@type': 'ListItem',
            position: 4,
            name: 'İletişim & Teklif',
            item: `${siteConfig.url}/#contact`,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        '@id': `${siteConfig.url}/#faq`,
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.answer,
          },
        })),
      },
    ],
  };
}

export const organizationJsonLd = buildStructuredData();
