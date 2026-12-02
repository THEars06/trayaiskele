'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { API_BASE, getImageSrc } from '@/lib/api';
import PageHero from '../components/PageHero';

interface ProjectImage {
  id: string;
  image: string;
}
interface Project {
  id: string;
  title: string;
  description: string | null;
  cover: string;
  images: ProjectImage[];
}

export default function ProjelerPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/projects`)
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setProjects(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHero
        badge="PROJELERİMİZ"
        title={
          <>
            Tamamlanan <span className="text-[#D91E26]">Projeler</span>
          </>
        }
        subtitle="Başarıyla tamamladığımız iskele ve kalıp sistemi projelerinden örnekler."
      />

      <section className="py-12 sm:py-16 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#D91E26]" />
            </div>
          ) : projects.length === 0 ? (
            <p className="text-center text-gray-500 py-16">Henüz proje eklenmemiş.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
              {projects.map((p) => {
                const cover = p.cover || p.images?.[0]?.image || '';
                return (
                  <Link
                    key={p.id}
                    href={`/projeler/${p.id}`}
                    className="group bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-md hover:shadow-xl border border-gray-100 transition-all duration-300 hover:-translate-y-1.5"
                  >
                    <div className="relative aspect-[16/10] bg-gray-100 overflow-hidden">
                      {cover ? (
                        <Image
                          src={getImageSrc(cover)}
                          alt={p.title}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="absolute inset-0 gradient-hero" />
                      )}
                      {p.images?.length > 0 && (
                        <span className="absolute bottom-3 right-3 bg-black/60 text-white text-xs px-2.5 py-1 rounded-full">
                          {p.images.length} görsel
                        </span>
                      )}
                    </div>
                    <div className="p-5 sm:p-6">
                      <h2 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-[#D91E26] transition-colors">
                        {p.title}
                      </h2>
                      {p.description && <p className="text-sm text-gray-600 line-clamp-3 mb-4">{p.description}</p>}
                      <span className="text-sm font-semibold text-[#D91E26]">Detayları Gör →</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
