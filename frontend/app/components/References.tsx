'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { API_BASE, getImageSrc } from '@/lib/api';

interface ReferenceItem {
  id: string;
  name: string;
  logo: string;
}

const References = () => {
  const [items, setItems] = useState<ReferenceItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch(`${API_BASE}/references`)
      .then((r) => r.json())
      .then((d) => Array.isArray(d) && setItems(d))
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  return (
    <section id="referanslar" className="section bg-[#F8FAFC]">
      <div className="container">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#D91E26]/10 text-[#D91E26] font-semibold rounded-full text-xs sm:text-sm tracking-wider uppercase mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D91E26]" />
            REFERANSLARIMIZ
          </span>
          <h2 className="section-title text-[#111317]">
            Bizimle <span className="text-[#D91E26]">Çalışanlar</span>
          </h2>
          <p className="section-subtitle">Trakya İskele Metal ile çalışan firmalar ve iş ortaklarımız.</p>
        </div>

        {!loaded ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#D91E26]" />
          </div>
        ) : items.length === 0 ? (
          <p className="text-center text-gray-500 py-8">Henüz referans eklenmemiş.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
            {items.map((it) => (
              <div
                key={it.id}
                className="bg-white rounded-2xl border border-gray-200/80 shadow-sm hover:shadow-md hover:border-[#D91E26]/30 transition-all duration-300 p-5 sm:p-6 flex flex-col items-center justify-center aspect-[3/2]"
              >
                <div className="relative w-full h-full">
                  <Image
                    src={getImageSrc(it.logo)}
                    alt={it.name || 'Referans'}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                    className="object-contain"
                  />
                </div>
                {it.name && <p className="mt-3 text-sm text-center text-gray-600 line-clamp-2">{it.name}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default References;
