'use client';

import { useState, useEffect } from 'react';
import { API_BASE, getImageSrc, getImageAlt } from '@/lib/api';
import Image from 'next/image';
import { useSiteData } from '@/lib/SiteData';

interface AboutStat {
  id: string;
  number: string;
  label: string;
  order: number;
}

interface AboutFeature {
  id: string;
  title: string;
  description: string;
  order: number;
}

const DEFAULT_CONTENT = {
  heroTitle: 'Neden Trakya İskele Metal?',
  heroDescription:
    'İnşaat ve endüstri projelerinde iş güvenliğini en üst seviyeye taşıyan, TS EN 12810 / 12811 standartlarına uygun galvanizli iskele sistemlerimizle Trakya ve Marmara genelinde çözüm ortağınızız.',
  heroImage: '/img/scaffolding-about.jpg',
};

const fallbackStats: AboutStat[] = [
  { id: '1', number: '15+', label: 'Yıllık Tecrübe', order: 1 },
  { id: '2', number: '500+', label: 'Tamamlanan Proje', order: 2 },
  { id: '3', number: '100K+ m²', label: 'İskele Stoğu', order: 3 },
  { id: '4', number: '%100', label: 'İş Güvenliği', order: 4 },
];

const fallbackFeatures: AboutFeature[] = [
  { id: '1', title: 'TSE & EN Sertifikalı Malzeme', description: 'Sıcak daldırma galvanizli, yüksek dayanımlı ve periyodik bakımlı iskele ekipmanları', order: 1 },
  { id: '2', title: 'Hızlı Lojistik & Zamanında Teslim', description: 'Geniş stok kapasitemiz ve kendi araç filomuzla şantiyenize kesintisiz sevkiyat', order: 2 },
  { id: '3', title: 'Uzman Kurulum & Söküm Ekibi', description: 'MYK belgeli montaj ustaları ile hızlı, eksiksiz ve güvenli kurulum hizmeti', order: 3 },
  { id: '4', title: 'Esnek Kiralama Modelleri', description: 'Günlük, haftalık ve aylık şantiye planına özel ekonomik kiralama seçenekleri', order: 4 },
];

const About = () => {
  const initial = useSiteData();
  const [stats, setStats] = useState<AboutStat[]>(
    initial.aboutStats && initial.aboutStats.length > 0 ? (initial.aboutStats as AboutStat[]) : fallbackStats,
  );
  const [features, setFeatures] = useState<AboutFeature[]>(
    initial.aboutFeatures && initial.aboutFeatures.length > 0 ? (initial.aboutFeatures as AboutFeature[]) : fallbackFeatures,
  );
  const [content, setContent] = useState({
    heroTitle: initial.contact?.['about.heroTitle'] || DEFAULT_CONTENT.heroTitle,
    heroDescription: initial.contact?.['about.heroDescription'] || DEFAULT_CONTENT.heroDescription,
    heroImage: initial.contact?.['about.heroImage'] || DEFAULT_CONTENT.heroImage,
  });

  const renderTitle = () => {
    const parts = content.heroTitle.trim().split(' ');
    if (parts.length === 0) return null;
    const last = parts.pop();
    const first = parts.join(' ');
    return (
      <>
        {first ? `${first} ` : ''}
        <span className="text-[#D91E26]">{last}</span>
      </>
    );
  };

  useEffect(() => {
    fetch(`${API_BASE}/about/stats`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setStats(data);
      })
      .catch(() => { });

    fetch(`${API_BASE}/about/features`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setFeatures(data);
      })
      .catch(() => { });

    fetch(`${API_BASE}/contact-info`)
      .then((res) => res.json())
      .then((data) => {
        if (!Array.isArray(data)) return;
        const map: Record<string, string> = {};
        data.forEach((item: { key: string; value: string }) => {
          map[item.key] = item.value;
        });
        setContent({
          heroTitle: map['about.heroTitle'] || DEFAULT_CONTENT.heroTitle,
          heroDescription: map['about.heroDescription'] || DEFAULT_CONTENT.heroDescription,
          heroImage: map['about.heroImage'] || DEFAULT_CONTENT.heroImage,
        });
      })
      .catch(() => { });
  }, []);

  return (
    <section id="about" className="pt-16 sm:pt-24 lg:pt-28 pb-20 sm:pb-24 bg-white overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left - Visual + Dark Stats Bar */}
          <div className="relative pt-4 pb-16 sm:pb-20 lg:pb-0 flex justify-center lg:justify-start">
            <div className="relative w-full max-w-md lg:max-w-lg">
              <div className="relative aspect-square rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-gray-100 bg-[#111317]">
                <Image
                  src={getImageSrc(content.heroImage)}
                  alt={getImageAlt(content.heroImage, 'Trakya İskele Metal iskele kurulum ve mühendislik ekibi')}
                  fill
                  sizes="(max-width: 1024px) 90vw, 512px"
                  quality={70}
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111317]/50 via-transparent to-transparent" />
              </div>

              {/* Architectural Accent Frame */}
              <div className="absolute inset-0 -z-10 translate-x-4 translate-y-4 sm:translate-x-6 sm:translate-y-6 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#D91E26]/20 to-[#111317]/10 pointer-events-none" />

              {/* Stats Bar */}
              <div className="absolute -bottom-6 sm:-bottom-8 left-1/2 -translate-x-1/2 w-[94%] sm:w-[92%]">
                <div className="bg-[#111317] text-white rounded-2xl shadow-2xl p-4 sm:p-5 grid grid-cols-4 gap-2 border border-white/10">
                  {stats.map((stat, index) => (
                    <div key={stat.id || index} className="text-center border-r border-white/10 last:border-r-0 px-1">
                      <div className="text-sm sm:text-lg font-extrabold text-[#FF4A52]">{stat.number}</div>
                      <div className="text-[10px] sm:text-xs text-gray-300 leading-tight mt-0.5">{stat.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right - Content */}
          <div className="pt-8 lg:pt-0">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#D91E26]/10 border border-[#D91E26]/20 rounded-full mb-5">
              <span className="w-2 h-2 bg-[#D91E26] rounded-full animate-pulse" />
              <span className="text-xs sm:text-sm font-semibold text-[#B2151C] uppercase tracking-wider">Kurumsal</span>
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-[#111317] mb-5 leading-tight">
              {renderTitle()}
            </h2>

            <p className="text-base sm:text-lg text-gray-600 leading-relaxed mb-8">
              {content.heroDescription}
            </p>

            {/* Features List */}
            <div className="space-y-4 mb-9">
              {features.map((feature, index) => (
                <div key={feature.id || index} className="flex items-start gap-4">
                  <div className="mt-1 w-7 h-7 rounded-lg bg-[#D91E26]/10 flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-[#D91E26]" fill="currentColor" viewBox="0 0 20 20">
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold text-[#111317] text-base sm:text-lg mb-0.5">{feature.title}</h3>
                    <p className="text-sm sm:text-base text-gray-500">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA */}
            <a
              href="#contact"
              className="group inline-flex items-center gap-3 bg-[#D91E26] hover:bg-[#B2151C] text-white px-6 py-3.5 rounded-xl font-semibold shadow-lg shadow-[#D91E26]/25 transition-all duration-300 text-sm sm:text-base"
            >
              <span>Bizimle İletişime Geçin</span>
              <span className="w-7 h-7 rounded-lg bg-white/20 flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
