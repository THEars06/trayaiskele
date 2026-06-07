'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { API_BASE, getImageSrc } from '@/lib/api';

interface Certificate {
  id: string;
  title: string;
  organization: string;
  year: string;
  description: string;
  image: string;
  isActive?: boolean;
}

export default function CertificateDetailPage() {
  const params = useParams<{ id: string }>();
  const certificateId = params?.id as string;
  const [certificate, setCertificate] = useState<Certificate | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  useEffect(() => {
    if (!certificateId) return;
    setLoading(true);
    fetch(`${API_BASE}/certificates/${certificateId}`)
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        setCertificate(data && data.isActive === false ? null : data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [certificateId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#35B5AA]" />
      </div>
    );
  }

  if (!certificate) {
    return (
      <div className="min-h-screen bg-gray-50 py-16">
        <div className="container mx-auto px-6 max-w-4xl text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Sertifika bulunamadı</h1>
          <p className="text-gray-600 mb-6">Aradığınız sertifika yayında değil ya da silinmiş olabilir.</p>
          <Link href="/certificates" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#35B5AA] text-white font-semibold hover:bg-[#2a9a90] transition-colors">
            Sertifikalara dön
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 sm:py-12 lg:py-16">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
        <div className="mb-6 sm:mb-8 flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm text-gray-500">
          <Link href="/certificates" className="hover:text-[#35B5AA]">Sertifikalar</Link>
          <span className="text-gray-300">/</span>
          <span className="text-gray-700 break-words min-w-0">{certificate.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(280px,440px),1fr] gap-6 sm:gap-8 items-start">
          <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-sm p-3">
            {certificate.image ? (
              <button type="button" onClick={() => setIsPreviewOpen(true)} className="block w-full overflow-hidden rounded-2xl bg-gray-50">
                <img src={getImageSrc(certificate.image)} alt={certificate.title} className="w-full max-h-[620px] object-contain" />
              </button>
            ) : (
              <div className="aspect-[4/3] rounded-2xl bg-gradient-to-br from-[#35B5AA] to-[#2a9a90] flex items-center justify-center">
                <svg className="w-16 h-16 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
            )}
            {certificate.image && (
              <p className="text-center text-xs text-gray-400 mt-3">Büyütmek için sertifikaya tıklayın.</p>
            )}
          </div>

          <article className="bg-white rounded-2xl sm:rounded-3xl border border-gray-100 p-5 sm:p-7 lg:p-8 shadow-sm">
            {certificate.year && (
              <span className="inline-block bg-[#35B5AA]/10 text-[#35B5AA] text-sm font-semibold px-3 py-1 rounded-full mb-4">
                {certificate.year}
              </span>
            )}
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 leading-tight break-words">
              {certificate.title}
            </h1>
            {certificate.organization && (
              <p className="text-[#35B5AA] font-semibold mb-6 break-words">{certificate.organization}</p>
            )}
            <div className="prose prose-sm sm:prose-base max-w-none text-gray-700 leading-relaxed whitespace-pre-line break-words">
              {certificate.description || 'Bu sertifika için açıklama henüz eklenmemiş.'}
            </div>
          </article>
        </div>
      </div>

      {isPreviewOpen && certificate.image && (
        <div className="fixed inset-0 z-50 bg-black/80 p-4 flex items-center justify-center" onClick={() => setIsPreviewOpen(false)}>
          <button type="button" onClick={() => setIsPreviewOpen(false)} className="absolute right-4 top-4 text-white text-3xl leading-none">×</button>
          <img src={getImageSrc(certificate.image)} alt={certificate.title} className="max-w-full max-h-[90vh] rounded-2xl object-contain" onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </div>
  );
}
