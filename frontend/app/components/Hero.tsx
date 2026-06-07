'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { API_BASE, getImageSrc } from '@/lib/api';

interface HeroItem {
  id: string;
  title: string;
  bgImage: string;
  href: string;
  order: number;
  isActive: boolean;
}

const fallbackSections = [
  { id: '1', title: 'Veteriner Klinik', bgImage: '/giphy.gif', href: '/VeterinaryClinics', order: 1, isActive: true },
  { id: '2', title: 'Petshop', bgImage: '/funny+pug+shopping+gif+meme.gif', href: '/petshop', order: 2, isActive: true },
  { id: '3', title: 'Pet Hotel', bgImage: '/9e12380306c779156912f1b511817a7a.gif', href: '/pethotel', order: 3, isActive: true },
];

const Hero = () => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [sections, setSections] = useState<HeroItem[]>(fallbackSections);

  const isVideoUrl = (src: string) => /\.(mp4|webm|ogg)$/i.test(src || '');

  useEffect(() => {
    fetch(`${API_BASE}/hero`)
      .then(res => res.json())
      .then(data => { if (Array.isArray(data) && data.length > 0) setSections(data); })
      .catch(() => {});
  }, []);

  return (
    <section>
      <div className="grid grid-cols-1 sm:grid-cols-3 h-auto sm:h-[400px] md:h-[450px] lg:h-[500px]">
        {sections.map((section) => (
          <Link
            href={section.href}
            key={section.id}
            onMouseEnter={() => setHoveredId(section.id)}
            onMouseLeave={() => setHoveredId(null)}
            aria-label={`${section.title} sayfasını incele`}
            className="group cursor-pointer relative overflow-hidden block h-48 sm:h-full focus:outline-none focus-visible:ring-4 focus-visible:ring-[#35B5AA]/50"
          >
            {/* GIF - her zaman arka planda */}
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
              <img
                src={getImageSrc(section.bgImage)}
                alt={section.title}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            )}

            {/* Şeffaf siyah karartma + blur - hover'da kalkar */}
            <div 
              className={`absolute inset-0 transition-all duration-500 ${
                hoveredId === section.id 
                  ? 'bg-black/15 backdrop-blur-0' 
                  : 'bg-black/50 backdrop-blur-sm'
              }`}
            ></div>
            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 via-black/30 to-transparent z-[1]"></div>

            {/* Başlık - Sol Alt */}
            <div 
              className="absolute bottom-3 sm:bottom-4 lg:bottom-5 left-3 sm:left-4 lg:left-5 right-3 sm:right-4 lg:right-5 z-10"
            >
              <h2 className="inline-flex items-center gap-2 text-white text-xl sm:text-2xl lg:text-3xl font-bold drop-shadow-lg transition-colors group-hover:text-[#35B5AA]">
                {section.title}
                <span className="hidden sm:inline-flex w-8 h-8 lg:w-9 lg:h-9 rounded-full bg-white/20 backdrop-blur-sm items-center justify-center transition-all group-hover:bg-[#35B5AA] group-hover:translate-x-1">
                  <svg className="w-4 h-4 lg:w-5 lg:h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </span>
              </h2>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default Hero;

