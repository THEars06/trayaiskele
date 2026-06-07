'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { API_BASE, getImageSrc } from '@/lib/api';

interface Certificate {
  id: string;
  title: string;
  organization: string;
  year: string;
  description: string;
  image: string;
  order: number;
}

export default function Sertifikalar() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/certificates`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setCertificates(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <section className="py-12 sm:py-16 lg:py-20 bg-gradient-to-br from-[#35B5AA]/10 to-white -mt-20 lg:-mt-24 pt-24 sm:pt-28 lg:pt-32">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 bg-[#35B5AA]/10 text-[#35B5AA] font-semibold rounded-full text-xs sm:text-sm mb-3 sm:mb-4">
              SERTİFİKALARIMIZ
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4 sm:mb-6">
              Uzmanlık & <span className="text-[#35B5AA]">Sertifikalar</span>
            </h1>
            <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
              Ekibimizin sahip olduğu ulusal ve uluslararası sertifikalar ile uzmanlık belgeleri.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 lg:py-20 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6">
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#35B5AA]" />
            </div>
          ) : certificates.length === 0 ? (
            <p className="text-center text-gray-500 py-16">Henüz sertifika eklenmemiş.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {certificates.map(cert => (
                <Link
                  key={cert.id}
                  href={`/certificates/${cert.id}`}
                  className="bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border border-gray-100 group"
                >
                  {cert.image ? (
                    <div className="relative aspect-[4/3] bg-gray-50">
                      <Image
                        src={getImageSrc(cert.image)}
                        alt={cert.title}
                        fill
                        className="object-contain p-3 group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  ) : (
                    <div className="aspect-[4/3] bg-gradient-to-br from-[#35B5AA] to-[#2a9a90] flex items-center justify-center">
                      <svg className="w-12 h-12 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                      </svg>
                    </div>
                  )}

                  <div className="p-5 sm:p-6">
                    {cert.year && (
                      <span className="inline-block bg-[#35B5AA]/10 text-[#35B5AA] text-xs sm:text-sm font-semibold px-2.5 sm:px-3 py-1 rounded-full mb-2 sm:mb-3">
                        {cert.year}
                      </span>
                    )}
                    <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-2 group-hover:text-[#35B5AA] transition-colors break-words">
                      {cert.title}
                    </h3>
                    {cert.organization && (
                      <p className="text-[#35B5AA] text-xs sm:text-sm font-medium mb-2 sm:mb-3 break-words">
                        {cert.organization}
                      </p>
                    )}
                    {cert.description && (
                      <p className="text-gray-600 text-xs sm:text-sm leading-relaxed break-words line-clamp-3">
                        {cert.description}
                      </p>
                    )}
                    <span className="inline-flex items-center gap-2 text-[#35B5AA] font-semibold text-sm mt-4">
                      Detayı Gör
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="py-12 sm:py-16 lg:py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="bg-gradient-to-r from-[#35B5AA] to-[#2a9a90] rounded-2xl sm:rounded-3xl p-6 sm:p-10 lg:p-12 text-center text-white">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">
              Uzman Ekibimizle Tanışın
            </h2>
            <p className="text-sm sm:text-base text-white/80 max-w-2xl mx-auto mb-6 sm:mb-8">
              Sertifikalı ve deneyimli veteriner kadromuzla evcil dostlarınız güvende.
            </p>
            <Link href="/team" className="inline-block bg-white text-[#35B5AA] px-6 sm:px-8 py-3 sm:py-4 rounded-full font-semibold hover:shadow-xl transition-all hover:-translate-y-1 text-sm sm:text-base">
              Ekibimizi Görüntüle
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}




