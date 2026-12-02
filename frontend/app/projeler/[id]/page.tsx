'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { API_BASE, getImageSrc } from '@/lib/api';
import PageHero from '../../components/PageHero';
import Lightbox from '../../components/Lightbox';

interface Project {
  id: string;
  title: string;
  description: string | null;
  cover: string;
  images: { id: string; image: string }[];
}

export default function ProjeDetayPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    if (!id) return;
    fetch(`${API_BASE}/projects/${id}`)
      .then(async (r) => {
        if (!r.ok) {
          setNotFound(true);
          return;
        }
        setProject(await r.json());
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  // Kapak + galeri görselleri (aynı görsel iki kez gösterilmez)
  const photos = useMemo(() => {
    if (!project) return [] as string[];
    const list = project.images.map((i) => i.image);
    if (project.cover && !list.includes(project.cover)) list.unshift(project.cover);
    return list;
  }, [project]);

  const lightboxItems = useMemo(
    () => photos.map((src) => ({ src: getImageSrc(src), caption: project?.title })),
    [photos, project],
  );

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center pt-24">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#D91E26]" />
      </div>
    );
  }

  if (notFound || !project) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 pt-24 text-center px-4">
        <p className="text-gray-600">Proje bulunamadı.</p>
        <Link href="/projeler" className="text-[#D91E26] font-semibold">
          ← Tüm projeler
        </Link>
      </div>
    );
  }

  return (
    <>
      <PageHero badge="PROJE" title={project.title} />

      <section className="py-10 sm:py-14 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
          <Link href="/projeler" className="inline-block mb-6 text-sm font-semibold text-[#D91E26]">
            ← Tüm projeler
          </Link>

          {project.description && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 sm:p-8 mb-8">
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">{project.description}</p>
            </div>
          )}

          {photos.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
              {photos.map((src, i) => (
                <button
                  key={src + i}
                  onClick={() => setOpen(i)}
                  className={`group relative overflow-hidden rounded-2xl bg-gray-100 shadow-md hover:shadow-xl transition-all ${
                    i === 0 ? 'col-span-2 md:col-span-3 aspect-[16/9]' : 'aspect-[4/3]'
                  }`}
                >
                  <Image
                    src={getImageSrc(src)}
                    alt={`${project.title} - ${i + 1}`}
                    fill
                    sizes={i === 0 ? '(max-width: 1024px) 100vw, 1024px' : '(max-width: 768px) 50vw, 33vw'}
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    priority={i === 0}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      <Lightbox items={lightboxItems} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />
    </>
  );
}
