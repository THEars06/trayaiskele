'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { API_BASE, getImageSrc } from '@/lib/api';
import Lightbox from './Lightbox';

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

function readProjeId() {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get('proje');
}

function setProjeInUrl(id: string | null) {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  if (id) url.searchParams.set('proje', id);
  else url.searchParams.delete('proje');
  const hash = url.hash || '#projeler';
  window.history.replaceState({}, '', `${url.pathname}${url.search}${hash}`);
}

const Projects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<number | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/projects`)
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setProjects(d))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    const apply = () => setActiveId(readProjeId());
    apply();
    window.addEventListener('popstate', apply);
    return () => window.removeEventListener('popstate', apply);
  }, []);

  const active = useMemo(() => projects.find((p) => p.id === activeId) || null, [projects, activeId]);

  const openProject = (id: string) => {
    setLightbox(null);
    setActiveId(id);
    setProjeInUrl(id);
  };

  const closeProject = () => {
    setLightbox(null);
    setActiveId(null);
    setProjeInUrl(null);
  };

  useEffect(() => {
    if (!activeId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && lightbox === null) closeProject();
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId, lightbox]);

  const lightboxItems = useMemo(() => {
    if (!active) return [];
    if (active.images.length > 0) {
      return active.images.map((img) => ({ src: getImageSrc(img.image), caption: active.title }));
    }
    if (active.cover) return [{ src: getImageSrc(active.cover), caption: active.title }];
    return [];
  }, [active]);

  return (
    <section id="projeler" className="section bg-[#F8FAFC]">
      <div className="container">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#D91E26]/10 text-[#D91E26] font-semibold rounded-full text-xs sm:text-sm tracking-wider uppercase mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D91E26]" />
            PROJELERİMİZ
          </span>
          <h2 className="section-title text-[#111317]">
            Tamamlanan <span className="text-[#D91E26]">Projeler</span>
          </h2>
          <p className="section-subtitle">Başarıyla tamamladığımız iskele ve kalıp sistemi projelerinden örnekler.</p>
        </div>

        {!loaded ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#D91E26]" />
          </div>
        ) : projects.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Henüz proje eklenmemiş.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-7">
            {projects.map((p) => {
              const cover = p.cover || p.images?.[0]?.image || '';
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => openProject(p.id)}
                  className="group text-left bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-gray-200/80 hover:border-[#D91E26]/30 transition-all duration-300 hover:-translate-y-1.5 flex flex-col"
                >
                  <div className="relative aspect-[16/10] bg-[#111317] overflow-hidden">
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
                  <div className="p-5 sm:p-6 flex-1 flex flex-col">
                    <h3 className="text-lg font-bold text-[#111317] mb-2 group-hover:text-[#D91E26] transition-colors">
                      {p.title}
                    </h3>
                    {p.description && <p className="text-sm text-gray-600 line-clamp-3 mb-4 flex-1">{p.description}</p>}
                    <span className="text-sm font-semibold text-[#D91E26]">Detayları Gör →</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {activeId && (
        <div
          className="fixed inset-0 z-[80] bg-black/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={closeProject}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {!active && loaded ? (
              <div className="p-8 text-center">
                <p className="text-gray-600 mb-4">Bu proje bulunamadı veya artık yayında değil.</p>
                <button
                  type="button"
                  onClick={closeProject}
                  className="px-5 py-2.5 rounded-xl bg-[#111317] text-white text-sm font-semibold hover:bg-[#D91E26] transition-colors"
                >
                  Kapat
                </button>
              </div>
            ) : !active ? (
              <div className="flex justify-center py-16">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#D91E26]" />
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-4 p-5 sm:p-6 border-b border-gray-100">
                  <h3 id="project-modal-title" className="text-xl sm:text-2xl font-bold text-[#111317]">
                    {active.title}
                  </h3>
                  <button
                    type="button"
                    onClick={closeProject}
                    aria-label="Kapat"
                    className="flex-shrink-0 p-2 rounded-full hover:bg-gray-100 text-gray-500"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <div className="p-5 sm:p-6 space-y-5">
                  {active.description && (
                    <p className="text-gray-600 whitespace-pre-line leading-relaxed">{active.description}</p>
                  )}
                  {active.images.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {active.images.map((img, i) => (
                        <button
                          key={img.id || i}
                          type="button"
                          onClick={() => setLightbox(i)}
                          className="relative aspect-[4/3] rounded-xl overflow-hidden bg-gray-100"
                        >
                          <Image
                            src={getImageSrc(img.image)}
                            alt={`${active.title} - ${i + 1}`}
                            fill
                            sizes="(max-width: 640px) 50vw, 33vw"
                            className="object-cover hover:scale-105 transition-transform duration-300"
                          />
                        </button>
                      ))}
                    </div>
                  ) : (
                    (active.cover && (
                      <button
                        type="button"
                        onClick={() => setLightbox(0)}
                        className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-gray-100"
                      >
                        <Image
                          src={getImageSrc(active.cover)}
                          alt={active.title}
                          fill
                          sizes="80vw"
                          className="object-cover"
                        />
                      </button>
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <Lightbox items={lightboxItems} index={lightbox} onClose={() => setLightbox(null)} onIndex={setLightbox} />
    </section>
  );
};

export default Projects;
