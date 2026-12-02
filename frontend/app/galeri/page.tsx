'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { API_BASE, getImageSrc } from '@/lib/api';
import PageHero from '../components/PageHero';
import Lightbox from '../components/Lightbox';

interface GalleryItem {
  id: string;
  image: string;
  caption: string;
}

export default function GaleriPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<number | null>(null);

  useEffect(() => {
    fetch(`${API_BASE}/gallery`)
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setItems(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const lightboxItems = useMemo(
    () => items.map((i) => ({ src: getImageSrc(i.image), caption: i.caption })),
    [items],
  );

  return (
    <>
      <PageHero
        badge="GALERİ"
        title={
          <>
            Çalışmalarımızdan <span className="text-[#D91E26]">Kareler</span>
          </>
        }
        subtitle="İskele kurulumları, şantiye ve ekip çalışmalarımızdan görüntüler."
      />

      <section className="py-12 sm:py-16 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#D91E26]" />
            </div>
          ) : items.length === 0 ? (
            <p className="text-center text-gray-500 py-16">Henüz galeriye resim eklenmemiş.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
              {items.map((it, i) => (
                <button
                  key={it.id}
                  onClick={() => setOpen(i)}
                  className="group text-left bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl border border-gray-100 transition-all duration-300 hover:-translate-y-1"
                >
                  <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
                    <Image
                      src={getImageSrc(it.image)}
                      alt={it.caption || 'Galeri görseli'}
                      fill
                      sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  {it.caption && <p className="p-3 sm:p-4 text-sm text-gray-700 line-clamp-2">{it.caption}</p>}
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
