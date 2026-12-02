'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { API_BASE, getImageSrc } from '@/lib/api';
import PageHero from '../components/PageHero';

interface ReferenceItem {
  id: string;
  name: string;
  logo: string;
}

export default function ReferanslarPage() {
  const [items, setItems] = useState<ReferenceItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/references`)
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setItems(d))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageHero
        badge="REFERANSLARIMIZ"
        title={
          <>
            Bizimle <span className="text-[#D91E26]">Çalışanlar</span>
          </>
        }
        subtitle="Güvenle iş birliği yaptığımız firmalar ve iş ortaklarımız."
      />

      <section className="py-12 sm:py-16 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#D91E26]" />
            </div>
          ) : items.length === 0 ? (
            <p className="text-center text-gray-500 py-16">Henüz referans eklenmemiş.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-6">
              {items.map((it) => (
                <div
                  key={it.id}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1 p-4 flex flex-col"
                >
                  <div className="relative aspect-[3/2]">
                    <Image
                      src={getImageSrc(it.logo)}
                      alt={it.name || 'Referans'}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                      className="object-contain"
                    />
                  </div>
                  {it.name && (
                    <p className="mt-3 text-center text-sm font-medium text-gray-700 line-clamp-2">{it.name}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
