import type { MetadataRoute } from 'next';
import { absoluteUrl } from './seo';
import { API_BASE } from '@/lib/api';

// Sitemap her istekte güncel proje listesini API'den okur (yeni projeler anında görünür).
export const dynamic = 'force-dynamic';

type ProjectSummary = { id: string; updatedAt?: string; createdAt?: string };

async function fetchProjects(): Promise<ProjectSummary[]> {
  try {
    const res = await fetch(`${API_BASE}/projects`, { cache: 'no-store' });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

// Not: /about, /services, /certificates vb. sayfalar middleware tarafından
// ana sayfaya yönlendirildiği için bilerek sitemap'e eklenmez.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await fetchProjects();
  const latest = projects
    .map((p) => new Date(p.updatedAt || p.createdAt || 0).getTime())
    .filter((t) => t > 0)
    .sort((a, b) => b - a)[0];
  const latestDate = latest ? new Date(latest) : undefined;

  return [
    { url: absoluteUrl('/'), changeFrequency: 'weekly', priority: 1 },
    { url: absoluteUrl('/projeler'), lastModified: latestDate, changeFrequency: 'weekly', priority: 0.8 },
    ...projects.map((p) => ({
      url: absoluteUrl(`/projeler/${p.id}`),
      lastModified: new Date(p.updatedAt || p.createdAt || Date.now()),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    { url: absoluteUrl('/galeri'), changeFrequency: 'weekly', priority: 0.6 },
    { url: absoluteUrl('/referanslar'), changeFrequency: 'monthly', priority: 0.5 },
  ];
}
