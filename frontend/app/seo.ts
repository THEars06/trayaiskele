import type { Metadata } from 'next';

export const siteConfig = {
  name: 'Pet Town Veteriner Kliniği',
  shortName: 'Pet Town',
  url: (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, ''),
  description:
    'Pet Town Veteriner Kliniği; KKTC ve Kıbrıs bölgesinde veteriner muayene, aşı, cerrahi, petshop, pet otel ve acil bakım hizmetleri sunar.',
  phone: '+90',
  address: 'Vatan Caddesi, Vadili 99670',
  locale: 'tr_TR',
};

export const defaultKeywords = [
  'Pet Town',
  'PetTown',
  'Pet-Town',
  'Pet town',
  'Pet Town Veteriner',
  'PetTown Veteriner',
  'Pet Town Vet',
  'PetTown Vet',
  'Pettown Veteriner Kliniği',
  'Pet Town Veteriner Kliniği',
  'Pet Town Hayvan Hastanesi',
  'Pettown Hayvan Hastanesi',
  'Pet Town Petshop',
  'PetTown Petshop',
  'Pet Town Pet Otel',
  'PetTown Pet Otel',
  'veteriner kliniği',
  'veteriner',
  'evcil hayvan',
  'kedi veterineri',
  'köpek veterineri',
  'aşı',
  'petshop',
  'pet otel',
  'acil veteriner',
  'KKTC veteriner',
  'Kıbrıs veteriner',
  'Cyprus veterinarian',
  'North Cyprus vet',
  'Lefkoşa veteriner',
  'Lefkosa vet',
  'Mağusa veteriner',
  'Famagusta vet',
  'Vadili veteriner',
  'Vadili petshop',
  'KKTC petshop',
  'Kıbrıs petshop',
  'Cyprus petshop',
  'Pet Town Mağusa',
  'PetTown Mağusa',
  'Pettown Mağusa',
  'Pet Town Magusa',
  'PetTown Magusa',
  'Pet Town Vadili',
  'PetTown Vadili',
  'Pettown Vadili',
  'Pet Town Lefkoşa',
  'PetTown Lefkoşa',
  'Pettown Lefkoşa',
  'Pet Town Lefkosa',
  'PetTown Lefkosa',
  'Pet Town KKTC',
  'PetTown KKTC',
  'Pettown KKTC',
  'Pet Town Kıbrıs',
  'PetTown Kıbrıs',
  'Pettown Kıbrıs',
  'Pet Town Cyprus',
  'PetTown Cyprus',
  'Kıbrıs pet otel',
  'KKTC pet otel',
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
  const fullTitle = title.includes(siteConfig.shortName) ? title : `${title} | ${siteConfig.shortName}`;
  const url = absoluteUrl(path);

  return {
    metadataBase: new URL(siteConfig.url),
    title: fullTitle,
    description,
    keywords: [...defaultKeywords, ...keywords],
    alternates: {
      canonical: url,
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
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
    },
  };
}

export const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'VeterinaryCare',
  name: siteConfig.name,
  url: siteConfig.url,
  description: siteConfig.description,
  telephone: siteConfig.phone,
  address: {
    '@type': 'PostalAddress',
    streetAddress: siteConfig.address,
  },
  areaServed: ['KKTC', 'Kıbrıs', 'Cyprus', 'North Cyprus', 'Lefkoşa', 'Mağusa', 'Vadili'],
  knowsAbout: [
    'Veteriner muayene',
    'Aşı uygulamaları',
    'Evcil hayvan bakımı',
    'Pet otel',
    'Petshop',
    'Acil veteriner hizmetleri',
    'KKTC veteriner hizmetleri',
    'Kıbrıs petshop',
    'Lefkoşa veteriner',
    'Mağusa veteriner',
    'Vadili veteriner',
    'Pet Town veteriner',
    'PetTown veteriner',
    'Pet Town petshop',
    'Pet Town KKTC',
    'Pet Town Kıbrıs',
  ],
};
