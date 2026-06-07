import type { MetadataRoute } from 'next';
import { API_BASE } from '@/lib/api';
import { absoluteUrl } from './seo';

const staticRoutes = [
  '/',
  '/about',
  '/services',
  '/team',
  '/certificates',
  '/blog',
  '/contact',
  '/randevu',
  '/petshop',
  '/petshop/urunler',
  '/pethotel',
  '/VeterinaryClinics',
];

async function fetchIds(endpoint: string) {
  try {
    const res = await fetch(`${API_BASE}/${endpoint}`, { cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    return data.map((item: { id?: string }) => item.id).filter(Boolean) as string[];
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [blogIds, certificateIds, productIds] = await Promise.all([
    fetchIds('blog'),
    fetchIds('certificates'),
    fetchIds('products'),
  ]);

  const now = new Date();
  const routes = [
    ...staticRoutes,
    ...blogIds.map(id => `/blog/${id}`),
    ...certificateIds.map(id => `/certificates/${id}`),
    ...productIds.map(id => `/petshop/urunler/${id}`),
  ];

  return routes.map(route => ({
    url: absoluteUrl(route),
    lastModified: now,
    changeFrequency: route === '/' ? 'weekly' : 'monthly',
    priority: route === '/' ? 1 : route.includes('/blog/') || route.includes('/certificates/') ? 0.7 : 0.8,
  }));
}
