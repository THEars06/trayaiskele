'use client';

import { useState, useEffect } from 'react';
import { API_BASE, getImageSrc } from '@/lib/api';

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
  heroTitle: 'Neden Pet Town?',
  heroDescription:
    "2014'ten bu yana evcil dostlarınıza profesyonel, sevgi dolu bakım sunuyoruz. Modern ekipmanlarımız ve uzman kadromuzla yanınızdayız.",
  heroImage: '/C4DD5F22-71C2-45DA-AFFE-41D77A9C4E6F.jpg',
};

const fallbackStats = [
  { id: '1', number: '10+', label: 'Yıllık Deneyim', order: 1 },
  { id: '2', number: '5000+', label: 'Mutlu Hasta', order: 2 },
  { id: '3', number: '15+', label: 'Uzman Hekim', order: 3 },
  { id: '4', number: '24/7', label: 'Acil Hizmet', order: 4 },
];

const fallbackFeatures = [
  { id: '1', title: 'Uzman Kadro', description: 'Deneyimli veteriner hekimler', order: 1 },
  { id: '2', title: 'Kaliteli Hizmet', description: 'Uluslararası standartlar', order: 2 },
  { id: '3', title: 'Sevgi Dolu Bakım', description: 'Her hasta bizim için özel', order: 3 },
  { id: '4', title: 'Modern Ekipman', description: 'Son teknoloji cihazlar', order: 4 },
];

const About = () => {
  const [stats, setStats] = useState<AboutStat[]>(fallbackStats);
  const [features, setFeatures] = useState<AboutFeature[]>(fallbackFeatures);
  const [content, setContent] = useState(DEFAULT_CONTENT);

  const renderTitle = () => {
    const parts = content.heroTitle.trim().split(' ');
    if (parts.length === 0) return null;
    const last = parts.pop();
    const first = parts.join(' ');
    return (
      <>
        {first ? `${first} ` : ''}
        <span className="text-[#35B5AA]">{last}</span>
      </>
    );
  };

  useEffect(() => {
    fetch(`${API_BASE}/about/stats`)
      .then(res => res.json())
      .then(data => { if (Array.isArray(data) && data.length > 0) setStats(data); })
      .catch(() => {});
    fetch(`${API_BASE}/about/features`)
      .then(res => res.json())
      .then(data => { if (Array.isArray(data) && data.length > 0) setFeatures(data); })
      .catch(() => {});
    fetch(`${API_BASE}/contact-info`)
      .then(res => res.json())
      .then(data => {
        if (!Array.isArray(data)) return;
        const map: Record<string, string> = {};
        data.forEach((item: any) => { map[item.key] = item.value; });
        setContent({
          heroTitle: map['about.heroTitle'] || DEFAULT_CONTENT.heroTitle,
          heroDescription: map['about.heroDescription'] || DEFAULT_CONTENT.heroDescription,
          heroImage: map['about.heroImage'] || DEFAULT_CONTENT.heroImage,
        });
      })
      .catch(() => {});
  }, []);
  return (
    <section id="about" className="pt-16 sm:pt-24 lg:pt-32 pb-16 sm:pb-20 bg-white overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-2 gap-10 sm:gap-12 lg:gap-16 items-center">
          {/* Left - Image */}
          <div className="relative pt-4 sm:pt-8 lg:pt-16 pb-16 sm:pb-20 lg:pb-0 flex justify-center lg:justify-start">
            <div className="relative w-full max-w-sm sm:max-w-md lg:max-w-lg">
              <div className="relative aspect-square rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl">
                <img src={getImageSrc(content.heroImage)} alt="Pet Town Veteriner Ekibi" className="w-full h-full object-cover" />
              </div>
              
              
              <div className="absolute inset-0 -z-10 translate-x-4 translate-y-4 sm:translate-x-6 sm:translate-y-6 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#35B5AA]/20 to-[#35B5AA]/5 pointer-events-none" />

              {/* Stats Bar — görsel genişliğine göre ortalı */}
              <div className="absolute -bottom-2 sm:-bottom-4 lg:-bottom-8 left-1/2 -translate-x-1/2 w-[92%] sm:w-[88%]">
                <div className="bg-white rounded-2xl shadow-2xl p-3 sm:p-5 grid grid-cols-4 gap-1 sm:gap-2 border border-gray-100">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center">
                    <div className="text-sm sm:text-lg font-bold text-[#35B5AA]">{stat.number}</div>
                    <div className="text-[9px] sm:text-[10px] text-gray-500 leading-tight">{stat.label}</div>
                  </div>
                ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right - Content */}
          <div className="pt-8 sm:pt-12 lg:pt-0">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 bg-[#35B5AA]/5 border border-[#35B5AA]/20 rounded-full mb-4 sm:mb-6">
              <span className="w-2 h-2 bg-[#35B5AA] rounded-full animate-pulse"></span>
              <span className="text-sm sm:text-base lg:text-lg font-semibold text-[#35B5AA]">Hakkımızda</span>
            </div>

            {/* Title */}
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 sm:mb-6 leading-tight">
              {renderTitle()}
            </h2>

            {/* Description */}
            <p className="text-base sm:text-lg text-gray-600 leading-relaxed mb-6 sm:mb-10">{content.heroDescription}</p>

            {/* Features List */}
            <div className="space-y-3 sm:space-y-4 mb-6 sm:mb-10">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="flex items-start gap-3 sm:gap-4"
                >
                  <div className="mt-1 w-6 h-6 rounded-full bg-[#35B5AA]/10 flex items-center justify-center flex-shrink-0">
                    <svg className="w-3.5 h-3.5 text-[#35B5AA]" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-semibold text-gray-800 text-base sm:text-lg mb-1">{feature.title}</h4>
                    <p className="text-sm sm:text-base text-gray-500">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA Button */}
            <button className="group inline-flex items-center gap-3 bg-[#35B5AA] text-white px-5 sm:px-6 py-2 rounded-full font-semibold shadow-lg shadow-black/10 transition-all duration-300 text-sm sm:text-base">
              Bizi Tanıyın
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
