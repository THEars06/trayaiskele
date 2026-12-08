import type { Metadata } from 'next';
import { SEO_IMAGES, cleanText } from '@/lib/api';

export const siteConfig = {
  /** Google site adı / marka (doğru yazım: baş harfleri büyük) */
  name: 'Trakya İskele Metal',
  shortName: 'Trakya İskele Metal',
  alternateNames: ['Trakya İskele', 'TRAKYA İSKELE METAL', 'trakyaiskele.com'],
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  title: 'İskele Kiralama Çorlu & Tekirdağ | Trakya İskele Metal',
  description:
    "Çorlu'da kiralık iskele: cephe iskelesi kiralama, flanşlı ve kalıp altı iskele, kurulum ve söküm. Tekirdağ, Çerkezköy, Edirne, Kırklareli ve Trakya'ya hizmet.",
  phone: '',
  email: '',
  address: '',
  ogImage: '/og-image.jpg',
  logo: '/icon.png',
  locale: 'tr_TR',
};

/** Sitedeki içerikte (SSS / hizmet bölgesi metinleri) geçen hizmet bölgeleri. */
export const SERVICE_AREAS: Array<{ type: 'City' | 'AdministrativeArea' | 'Place'; name: string }> = [
  { type: 'City', name: 'Çorlu' },
  { type: 'AdministrativeArea', name: 'Tekirdağ' },
  { type: 'City', name: 'Çerkezköy' },
  { type: 'AdministrativeArea', name: 'Edirne' },
  { type: 'AdministrativeArea', name: 'Kırklareli' },
  { type: 'Place', name: 'Trakya' },
  { type: 'Place', name: 'Marmara Bölgesi' },
];

export function absoluteUrl(path = '/') {
  return `${siteConfig.url}${path.startsWith('/') ? path : `/${path}`}`;
}

export function createSeoMetadata({
  title,
  description,
  path = '/',
  noIndex = false,
  geo,
}: {
  title: string;
  description: string;
  path?: string;
  noIndex?: boolean;
  geo?: { latitude: number; longitude: number };
  /** Geriye dönük uyumluluk için kabul edilir; meta keywords Google tarafından kullanılmadığı için yazılmaz. */
  keywords?: string[];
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
      'geo.placename': 'Çorlu, Tekirdağ',
      ...(geo
        ? {
            'geo.position': `${geo.latitude};${geo.longitude}`,
            ICBM: `${geo.latitude}, ${geo.longitude}`,
          }
        : {}),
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
          alt: `${siteConfig.name} – kiralık iskele ve kalıp sistemleri`,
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
  services?: Array<{ title: string; description?: string; image?: string }>;
  faqs?: Array<{ question: string; answer: string }>;
  gallery?: Array<{ image: string; caption?: string }>;
}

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

/** "Hatip, Koşubayırı Sk. No:36, 59860 Çorlu/Tekirdağ, Türkiye" gibi adresi parçalar. */
export function parseAddress(address?: string) {
  const raw = cleanText(address);
  if (!raw) return undefined;
  const m = raw.match(/^(.*?),?\s*(\d{5})\s+([^,/]+)\/([^,]+)/);
  if (m) {
    return {
      '@type': 'PostalAddress',
      streetAddress: m[1].trim(),
      postalCode: m[2],
      addressLocality: m[3].trim(),
      addressRegion: m[4].trim(),
      addressCountry: 'TR',
    };
  }
  return { '@type': 'PostalAddress', streetAddress: raw, addressCountry: 'TR' };
}

const areaServedLd = () => SERVICE_AREAS.map((a) => ({ '@type': a.type, name: a.name }));

const imageUrl = (img: string) => {
  if (!img) return '';
  if (img.startsWith('http')) return img;
  if (SEO_IMAGES[img]) return absoluteUrl(SEO_IMAGES[img].src);
  if (img.startsWith('/uploads')) return `${(process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '')}${img}`;
  return absoluteUrl(img);
};

export function buildStructuredData(input: SeoJsonLdInput = {}) {
  const phone = (input.phone || '').replace(/[^\d+]/g, '');
  const email = input.email || '';
  const address = parseAddress(input.address);
  const openingHours = parseOpeningHours(input.hours);
  const services = (input.services || []).filter((s) => s.title);
  const faqs = (input.faqs || []).filter((f) => f.question && f.answer);
  const sameAs = (input.sameAs || []).filter(Boolean);
  const orgId = `${siteConfig.url}/#organization`;
  const websiteId = `${siteConfig.url}/#website`;

  // Sitede kullanılan hazır iskele görselleri + galeriden ilk görseller (ImageObject)
  const staticImages = Object.values(SEO_IMAGES).map((v) => ({ url: absoluteUrl(v.src), caption: v.alt }));
  const galleryImages = (input.gallery || [])
    .filter((g) => g.image)
    .slice(0, 12)
    .map((g, i) => ({
      url: imageUrl(g.image),
      caption: cleanText(g.caption) || `Trakya İskele Metal iskele çalışması ${i + 1}`,
    }));
  const imageObjects = [...staticImages, ...galleryImages].map((img, i) => ({
    '@type': 'ImageObject',
    '@id': `${siteConfig.url}/#image-${i + 1}`,
    url: img.url,
    contentUrl: img.url,
    caption: img.caption,
    name: img.caption,
    inLanguage: 'tr-TR',
  }));
  const primaryImage = { '@type': 'ImageObject', '@id': `${siteConfig.url}/#primaryimage`, url: absoluteUrl(siteConfig.ogImage), contentUrl: absoluteUrl(siteConfig.ogImage), width: 1200, height: 630, caption: `${siteConfig.name} – kiralık iskele ve kalıp sistemleri` };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: `${siteConfig.url}/`,
        name: siteConfig.name,
        alternateName: siteConfig.alternateNames,
        description: siteConfig.description,
        inLanguage: 'tr-TR',
        publisher: { '@id': orgId },
      },
      {
        '@type': 'WebPage',
        '@id': `${siteConfig.url}/#webpage`,
        url: `${siteConfig.url}/`,
        name: siteConfig.title,
        description: siteConfig.description,
        inLanguage: 'tr-TR',
        isPartOf: { '@id': websiteId },
        about: { '@id': orgId },
        primaryImageOfPage: { '@id': `${siteConfig.url}/#primaryimage` },
      },
      primaryImage,
      {
        '@type': 'HomeAndConstructionBusiness',
        '@id': orgId,
        name: siteConfig.name,
        alternateName: siteConfig.alternateNames,
        url: `${siteConfig.url}/`,
        logo: {
          '@type': 'ImageObject',
          '@id': `${siteConfig.url}/#logo`,
          url: absoluteUrl(siteConfig.logo),
          contentUrl: absoluteUrl(siteConfig.logo),
          width: 512,
          height: 512,
          caption: siteConfig.name,
        },
        image: [absoluteUrl(siteConfig.ogImage), ...staticImages.slice(0, 4).map((i) => i.url)],
        description: siteConfig.description,
        slogan: 'Çorlu ve Trakya\'da iskele ve kalıp sistemleri kiralama',
        ...(phone ? { telephone: phone } : {}),
        ...(email ? { email } : {}),
        ...(address ? { address } : {}),
        ...(input.geo ? { geo: { '@type': 'GeoCoordinates', ...input.geo } } : {}),
        areaServed: areaServedLd(),
        ...(phone || email
          ? {
              contactPoint: [
                {
                  '@type': 'ContactPoint',
                  contactType: 'customer service',
                  ...(phone ? { telephone: phone } : {}),
                  ...(email ? { email } : {}),
                  areaServed: 'TR',
                  availableLanguage: ['Turkish'],
                },
              ],
            }
          : {}),
        ...(openingHours.length > 0 ? { openingHoursSpecification: openingHours } : {}),
        ...(sameAs.length > 0 ? { sameAs } : {}),
        ...(services.length > 0
          ? {
              hasOfferCatalog: {
                '@type': 'OfferCatalog',
                name: 'İskele ve Kalıp Sistemleri Kiralama',
                itemListElement: services.map((_, i) => ({
                  '@type': 'Offer',
                  itemOffered: { '@id': `${siteConfig.url}/#service-${i + 1}` },
                })),
              },
            }
          : {}),
      },
      ...services.map((s, i) => ({
        '@type': 'Service',
        '@id': `${siteConfig.url}/#service-${i + 1}`,
        name: s.title,
        serviceType: 'İskele ve kalıp sistemleri kiralama',
        ...(cleanText(s.description) ? { description: cleanText(s.description) } : {}),
        url: `${siteConfig.url}/#services`,
        provider: { '@id': orgId },
        areaServed: areaServedLd(),
        ...(s.image ? { image: imageUrl(s.image) } : {}),
      })),
      ...imageObjects,
      ...(faqs.length > 0
        ? [
            {
              '@type': 'FAQPage',
              '@id': `${siteConfig.url}/#faq`,
              inLanguage: 'tr-TR',
              mainEntity: faqs.map((f) => ({
                '@type': 'Question',
                name: f.question,
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: f.answer,
                },
              })),
            },
          ]
        : []),
    ],
  };
}
