'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { API_BASE, getImageSrc, cleanText } from '@/lib/api';
import { useSiteData } from '@/lib/SiteData';
import Lightbox from './Lightbox';

interface GalleryItem {
  id: string;
  image: string;
  caption: string;
}

const Gallery = () => {
  const initial = useSiteData().gallery as GalleryItem[] | undefined;
  const [items, setItems] = useState<GalleryItem[]>(initial ?? []);
  const [loaded, setLoaded] = useState(initial !== undefined);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/gallery`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setItems(d))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  const lightboxItems = useMemo(
    () => items.map((i) => ({ src: getImageSrc(i.image), caption: cleanText(i.caption) })),
    [items],
  );

  // Panelden girilen başlık/alt yazı otomatik alt metin olur; aynı yazı tekrar ederse sıra numarası eklenir.
  const altTexts = useMemo(() => {
    const seen: Record<string, number> = {};
    return items.map((it) => {
      const base = cleanText(it.caption) || 'İskele kurulum çalışması';
      seen[base] = (seen[base] || 0) + 1;
      const alt = `${base} – Trakya İskele Metal`;
      return seen[base] > 1 ? `${alt} (görsel ${seen[base]})` : alt;
    });
  }, [items]);

  if (!loaded || items.length === 0) return null;

  return (
    <section id="galeri" className="section bg-white">
      <div className="container">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#D91E26]/10 text-[#B2151C] font-semibold rounded-full text-xs sm:text-sm tracking-wider uppercase mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D91E26]" />
            GALERİ
          </span>
          <h2 className="section-title text-[#111317]">
            İskele Çalışmalarımızdan <span className="text-[#D91E26]">Kareler</span>
          </h2>
          <p className="section-subtitle">İskele kurulumları, şantiye ve ekip çalışmalarımızdan görüntüler.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
            {items.map((it, i) => (
              <button
                key={it.id}
                type="button"
                onClick={() => setOpen(i)}
                className="group text-left bg-[#F8FAFC] rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-gray-200/80 transition-all duration-300 hover:-translate-y-1"
              >
                <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
                  <Image
                    src={getImageSrc(it.image)}
                    alt={altTexts[i]}
                    title={cleanText(it.caption) || undefined}
                    fill
                    sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                {cleanText(it.caption) && <p className="p-3 sm:p-4 text-sm text-gray-700 line-clamp-2">{cleanText(it.caption)}</p>}
              </button>
            ))}
        </div>
      </div>

      <Lightbox items={lightboxItems} index={open} onClose={() => setOpen(null)} onIndex={setOpen} />
    </section>
  );
};

export default Gallery;
