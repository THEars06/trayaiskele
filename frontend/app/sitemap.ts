import type { MetadataRoute } from 'next';
import { absoluteUrl } from './seo';
import { SEO_IMAGES, getImageSrc } from '@/lib/api';
import { fetchApi, onlyActive } from '@/lib/server-data';

export const dynamic = 'force-dynamic';

// Sunucu (süreç) başlangıcı: dağıtım zamanına yakın, sabit bir "son güncelleme" değeri.
const DEPLOY_TIME = new Date();

interface Dated {
  image?: string;
  cover?: string;
  images?: Array<{ image: string }>;
  createdAt?: string;
  updatedAt?: string;
  isActive?: boolean;
}

const toAbs = (img: string) => {
  const src = getImageSrc(img);
  return src.startsWith('http') ? src : absoluteUrl(src);
};

// Galeri, referanslar ve projeler ana sayfa bölümleridir; ayrı URL'leri sitemap'e eklenmez.
// Görseller (hazır iskele görselleri + galeri + proje kapakları) ana sayfa girdisinin altında listelenir.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [gallery, projects, posts] = await Promise.all([
    fetchApi<Dated[]>('/gallery', 60),
    fetchApi<Dated[]>('/projects', 60),
    fetchApi<Array<{ slug: string; image?: string; updatedAt: string; publishedAt?: string | null }>>('/blog', 60),
  ]);
  const blog = Array.isArray(posts) ? posts : [];
  const gal = onlyActive(gallery);
  const proj = onlyActive(projects);

  const images = new Set<string>();
  Object.values(SEO_IMAGES).forEach((v) => images.add(absoluteUrl(v.src)));
  gal.forEach((g) => g.image && images.add(toAbs(g.image)));
  proj.forEach((p) => {
    if (p.cover) images.add(toAbs(p.cover));
    p.images?.forEach((i) => i.image && images.add(toAbs(i.image)));
  });

  const dates = [...gal, ...proj]
    .flatMap((x) => [x.updatedAt, x.createdAt])
    .filter(Boolean)
    .map((d) => new Date(d as string))
    .filter((d) => !isNaN(d.getTime()));
  const lastModified = new Date(Math.max(DEPLOY_TIME.getTime(), ...dates.map((d) => d.getTime())));

  const blogLast = blog.length
    ? new Date(Math.max(...blog.map((p) => new Date(p.updatedAt).getTime())))
    : undefined;

  return [
    {
      url: absoluteUrl('/'),
      lastModified,
      changeFrequency: 'weekly',
      priority: 1,
      images: [...images].slice(0, 1000),
    },
    ...(blog.length
      ? [
          {
            url: absoluteUrl('/blog'),
            lastModified: blogLast,
            changeFrequency: 'weekly' as const,
            priority: 0.8,
          },
          ...blog.map((p) => ({
            url: absoluteUrl(`/blog/${p.slug}`),
            lastModified: new Date(p.updatedAt),
            changeFrequency: 'monthly' as const,
            priority: 0.7,
            ...(p.image ? { images: [toAbs(p.image)] } : {}),
          })),
        ]
      : []),
  ];
}
