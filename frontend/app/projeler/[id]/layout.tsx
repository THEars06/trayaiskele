import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { API_BASE, getImageSrc } from '@/lib/api';
import { absoluteUrl, createSeoMetadata } from '../../seo';

type Project = {
  id: string;
  title: string;
  description: string | null;
  cover: string;
  images: { image: string }[];
};

async function getProject(id: string): Promise<Project | null> {
  try {
    const res = await fetch(`${API_BASE}/projects/${encodeURIComponent(id)}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    return (await res.json()) as Project;
  } catch {
    return null;
  }
}

function toAbsolute(src: string) {
  const resolved = getImageSrc(src);
  return /^https?:\/\//i.test(resolved) ? resolved : absoluteUrl(resolved);
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const project = await getProject(id);

  if (!project) {
    return createSeoMetadata({
      title: 'Proje bulunamadı',
      description: 'Aradığınız proje bulunamadı.',
      path: `/projeler/${id}`,
      noIndex: true,
    });
  }

  const plain = (project.description || '').replace(/\s+/g, ' ').trim();
  const description =
    plain.length > 0
      ? plain.length > 160
        ? `${plain.slice(0, 157).trimEnd()}...`
        : plain
      : `${project.title} - Trakya İskele Metal tarafından tamamlanan iskele ve kalıp sistemi projesi.`;

  const base = createSeoMetadata({ title: project.title, description, path: `/projeler/${id}` });
  const cover = project.cover || project.images?.[0]?.image;
  if (!cover) return base;

  const image = toAbsolute(cover);
  return {
    ...base,
    openGraph: { ...base.openGraph, images: [{ url: image, alt: project.title }] },
    twitter: { ...base.twitter, images: [image] },
  };
}

export default async function ProjeDetayLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getProject(id);
  // Olmayan / gizli proje için gerçek 404 döner (soft-404 olmasın)
  if (!project) notFound();
  return children;
}
