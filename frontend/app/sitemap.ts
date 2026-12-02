import type { MetadataRoute } from 'next';
import { absoluteUrl } from './seo';

// Galeri, referanslar ve projeler ana sayfa bölümleridir; ayrı URL'leri sitemap'e eklenmez.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: absoluteUrl('/'), changeFrequency: 'weekly', priority: 1 }];
}
