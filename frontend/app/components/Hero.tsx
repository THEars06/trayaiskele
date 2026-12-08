'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { API_BASE, getImageSrc, getImageAlt, titleAlt } from '@/lib/api';
import { useSiteData } from '@/lib/SiteData';

interface HeroItem {
  id: string;
  title: string;
  bgImage: string;
  href: string;
  order: number;
  isActive: boolean;
}

interface BannerConfig {
  image: string;
  title: string;
  highlight: string;
  description: string;
}

const DEFAULT_BANNER: BannerConfig = {
  image: '/img/scaffolding-banner.jpg',
  title: "Çorlu ve Trakya'da Güvenli",
  highlight: 'İskele Kiralama',
  description:
    'Çorlu merkezli Trakya İskele Metal ile cephe iskelesi, flanşlı iskele ve kalıp altı iskele kiralama; kurulum, söküm ve sevkiyat tek elden.',
};

const fallbackSections: HeroItem[] = [
  {
    id: '1',
    title: 'Güvenlikli Dış Cephe İskelesi',
    bgImage: '/img/scaffolding-facade.jpg',
    href: '#services',
    order: 1,
    isActive: true,
  },
  {
    id: '2',
    title: 'Kalıp Altı Ağır Yük İskelesi',
    bgImage: '/img/scaffolding-shoring.jpg',
    href: '#services',
    order: 2,
    isActive: true,
  },
  {
    id: '3',
    title: 'Flanşlı (Ringlock) İskele Sistemleri',
    bgImage: '/img/scaffolding-ringlock.jpg',
    href: '#services',
    order: 3,
    isActive: true,
  },
];

interface HighlightItem {
  label: string;
  sub: string;
}

const DEFAULT_HIGHLIGHTS: HighlightItem[] = [
  { label: 'TS EN 12810 / 12811', sub: 'Sertifikalı Sistemler' },
  { label: 'Hızlı Sevkiyat', sub: 'Trakya & Marmara Geneli' },
  { label: 'Anahtar Teslim', sub: 'Kurulum & Söküm Ekibi' },
  { label: 'Mühendislik', sub: 'Projelendirme & Statik Destek' },
];

const bannerFromMap = (map: Record<string, string> = {}): BannerConfig => ({
  image: map['hero.bannerImage'] || DEFAULT_BANNER.image,
  title: map['hero.bannerTitle'] || DEFAULT_BANNER.title,
  highlight: map['hero.bannerHighlight'] || DEFAULT_BANNER.highlight,
  description: map['hero.bannerDescription'] || DEFAULT_BANNER.description,
});

const highlightsFromMap = (map: Record<string, string> = {}): HighlightItem[] => {
  if (map['hero.highlights']) {
    try {
      const parsed = JSON.parse(map['hero.highlights']);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch { /* fallback */ }
  }
  return DEFAULT_HIGHLIGHTS;
};

const Hero = () => {
  const initial = useSiteData();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [sections, setSections] = useState<HeroItem[]>(
    initial.hero && initial.hero.length > 0 ? (initial.hero as HeroItem[]) : fallbackSections,
  );
  const [banner, setBanner] = useState<BannerConfig>(bannerFromMap(initial.contact));
  const [highlights, setHighlights] = useState<HighlightItem[]>(highlightsFromMap(initial.contact));

  const isVideoUrl = (src: string) => /\.(mp4|webm|ogg)$/i.test(src || '');

  useEffect(() => {
    fetch(`${API_BASE}/hero`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setSections(data);
        }
      })
      .catch(() => {});

    fetch(`${API_BASE}/contact-info`)
      .then((res) => res.json())
      .then((data) => {
        if (!Array.isArray(data)) return;
        const map: Record<string, string> = {};
        data.forEach((item: { key: string; value: string }) => {
          map[item.key] = item.value;
        });
        setBanner(bannerFromMap(map));
        setHighlights(highlightsFromMap(map));
      })
      .catch(() => {});
  }, []);

  const resolveHref = (href: string) => {
    if (!href) return '#services';
    if (href.startsWith('#') || href.startsWith('http')) return href;
    return '#services';
  };

  return (
    <section id="hero" className="relative bg-[#111317] pt-20 lg:pt-24 overflow-hidden">
      {/* Top Corporate Hero Banner with Uploadable Background Image/Video */}
      <div className="relative border-b border-white/10 overflow-hidden">
        {/* Background Media */}
        {banner.image && (
          isVideoUrl(banner.image) ? (
            <video
              src={getImageSrc(banner.image)}
              className="absolute inset-0 w-full h-full object-cover"
              autoPlay
              loop
              muted
              playsInline
            />
          ) : (
            <Image
              src={getImageSrc(banner.image)}
              alt={getImageAlt(banner.image, 'Şantiyede kurulu iskele sistemi – Trakya İskele Metal kiralık iskele')}
              fill
              priority
              fetchPriority="high"
              sizes="100vw"
              quality={50}
              className="object-cover"
            />
          )
        )}

        {/* Dark Industrial Gradient Overlays for Crisp Readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0D10]/95 via-[#111317]/82 to-[#111317]/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#111317] via-transparent to-[#111317]/40" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#D91E26]/15 rounded-full blur-3xl pointer-events-none" />

        <div className="container mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20 lg:py-24 relative z-10">
          <div className="max-w-4xl">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-[1.12] tracking-tight mb-6 drop-shadow-md">
              {banner.title}{' '}
              <span className="text-[#D91E26]">{banner.highlight}</span>
            </h1>

            <p className="text-base sm:text-lg lg:text-xl text-gray-200 leading-relaxed max-w-2xl mb-8 sm:mb-10 drop-shadow-sm">
              {banner.description}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#contact"
                className="inline-flex items-center gap-2.5 bg-[#D91E26] hover:bg-[#B2151C] text-white font-semibold px-7 py-3.5 rounded-xl shadow-xl shadow-[#D91E26]/30 hover:-translate-y-0.5 transition-all duration-300 text-sm sm:text-base"
              >
                <span>Hemen Teklif Al</span>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </a>
              <a
                href="#services"
                className="inline-flex items-center gap-2.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold px-7 py-3.5 rounded-xl backdrop-blur-md transition-all duration-300 text-sm sm:text-base"
              >
                <span>Sistemlerimizi İncele</span>
              </a>
            </div>
          </div>

          {/* Industrial Highlights Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mt-12 sm:mt-16 pt-8 border-t border-white/15">
            {highlights.map((item, idx) => (
              <div
                key={`${item.label}-${idx}`}
                className="bg-[#111317]/70 border border-white/15 rounded-xl px-4 py-3.5 backdrop-blur-md"
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-1.5 h-4 rounded-full bg-[#D91E26]" />
                  <p className="text-sm sm:text-base font-bold text-white">{item.label}</p>
                </div>
                <p className="text-xs sm:text-sm text-gray-300 pl-3.5">{item.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Dynamic Showcase Grid (Panelden Hero Yönetimi ile düzenlenir) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 h-auto sm:h-[360px] md:h-[420px] lg:h-[460px] bg-[#0B0D10]">
        {sections.map((section, idx) => (
          <a
            href={resolveHref(section.href)}
            key={section.id}
            onMouseEnter={() => setHoveredId(section.id)}
            onMouseLeave={() => setHoveredId(null)}
            className="group cursor-pointer relative overflow-hidden block h-56 sm:h-full border-b sm:border-b-0 sm:border-r border-white/10 last:border-0 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D91E26]/60"
          >
            {isVideoUrl(section.bgImage) ? (
              <video
                src={getImageSrc(section.bgImage)}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                autoPlay
                loop
                muted
                playsInline
              />
            ) : (
              <Image
                src={getImageSrc(section.bgImage)}
                alt={getImageAlt(section.bgImage, titleAlt(section.title))}
                fill
                sizes="(max-width: 640px) 100vw, 33vw"
                quality={65}
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
            )}

            {/* Dark Industrial Overlay */}
            <div
              className={`absolute inset-0 transition-all duration-500 ${
                hoveredId === section.id ? 'bg-black/25' : 'bg-black/55'
              }`}
            />
            <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-[#0B0D10]/95 via-[#0B0D10]/40 to-transparent z-[1]" />

            {/* Index Badge */}
            <div className="absolute top-4 left-4 sm:top-5 sm:left-5 z-10">
              <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-[#111317]/80 border border-white/15 text-xs font-bold text-[#ff6b72] tracking-wider">
                0{idx + 1}
              </span>
            </div>

            {/* Bottom Title */}
            <div className="absolute bottom-5 left-5 right-5 z-10">
              <div className="w-8 h-1 bg-[#D91E26] mb-3 transition-all duration-300 group-hover:w-14" />
              <div className="flex items-end justify-between gap-3">
                <h2 className="text-white text-xl sm:text-2xl font-bold drop-shadow-lg leading-snug group-hover:text-white transition-colors">
                  {section.title}
                </h2>
                <span className="flex-shrink-0 w-10 h-10 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center transition-all duration-300 group-hover:bg-[#D91E26] group-hover:translate-x-1">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};

export default Hero;
