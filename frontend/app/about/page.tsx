'use client';

import { useEffect, useState } from 'react';
import { API_BASE, getImageSrc } from '@/lib/api';

const DEFAULT_CONTENT = {
  heroTitle: 'Neden Pet Town?',
  heroDescription:
    '2014 yılından bu yana evcil dostlarınıza profesyonel, sevgi dolu bakım sunuyoruz. Modern ekipmanlarımız ve uzman kadromuzla her zaman yanınızdayız.',
  heroImage: '/C4DD5F22-71C2-45DA-AFFE-41D77A9C4E6F.jpg',
  missionText:
    'Evcil hayvanların sağlık ve mutluluğunu en üst düzeyde tutmak için profesyonel veteriner hizmetleri sunmak ve hayvan sahiplerine güvenilir bir partner olmak.',
  visionText:
    'Türkiye\'nin en güvenilir ve tercih edilen veteriner kliniği olmak, evcil hayvan bakımında yenilikçi çözümler sunmak ve sektörde örnek teşkil eden bir kurum olmak.',
};

export default function Hakkimizda() {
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
    fetch(`${API_BASE}/contact-info`)
      .then((res) => res.json())
      .then((data) => {
        if (!Array.isArray(data)) return;
        const map: Record<string, string> = {};
        data.forEach((item: any) => { map[item.key] = item.value; });
        setContent({
          heroTitle: map['about.heroTitle'] || DEFAULT_CONTENT.heroTitle,
          heroDescription: map['about.heroDescription'] || DEFAULT_CONTENT.heroDescription,
          heroImage: map['about.heroImage'] || DEFAULT_CONTENT.heroImage,
          missionText: map['about.missionText'] || DEFAULT_CONTENT.missionText,
          visionText: map['about.visionText'] || DEFAULT_CONTENT.visionText,
        });
      })
      .catch(() => {});
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-gradient-to-br from-[#35B5AA]/10 to-white -mt-20 lg:-mt-24 pt-24 sm:pt-28 lg:pt-32">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-8 sm:gap-12 lg:gap-16 items-center">
            <div className="order-2 lg:order-1">
              <span className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 bg-[#35B5AA]/10 text-[#35B5AA] font-semibold rounded-full text-xs sm:text-sm mb-3 sm:mb-4">
                HAKKIMIZDA
              </span>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4 sm:mb-6">{renderTitle()}</h1>
              <p className="text-base sm:text-lg text-gray-600 leading-relaxed mb-4 sm:mb-6 break-words">
                {content.heroDescription}
              </p>
            </div>
            <div className="relative order-1 lg:order-2 max-w-md mx-auto lg:max-w-none w-full">
              <div className="aspect-square rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl">
                <img src={getImageSrc(content.heroImage)} alt="Pet Town Veteriner Ekibi" className="w-full h-full object-cover" />
              </div>
              <div className="absolute -z-10 -bottom-4 -right-4 sm:-bottom-6 sm:-right-6 w-full h-full rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#35B5AA]/20 to-[#35B5AA]/5"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid sm:grid-cols-2 gap-5 sm:gap-6 lg:gap-8">
            <div className="bg-gradient-to-br from-[#35B5AA] to-[#2a9a90] rounded-2xl sm:rounded-3xl p-5 sm:p-7 lg:p-8 text-white">
              <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Misyonumuz</h3>
              <p className="text-sm sm:text-base text-white/90 leading-relaxed break-words">{content.missionText}</p>
            </div>
            <div className="bg-gray-50 rounded-2xl sm:rounded-3xl p-5 sm:p-7 lg:p-8 border border-gray-100">
              <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-3 sm:mb-4">Vizyonumuz</h3>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed break-words">{content.visionText}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
