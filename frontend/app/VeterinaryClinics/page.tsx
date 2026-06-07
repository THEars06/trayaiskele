'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { API_BASE, getImageSrc } from '@/lib/api';
import { useHeroItem } from '@/lib/useHeroItem';
import PageHeroMedia from '../components/PageHeroMedia';

interface ClinicService {
  id?: string;
  title: string;
  description: string;
  image?: string;
  order?: number;
  isActive?: boolean;
}

const fallbackServices: ClinicService[] = [
  {
    title: 'Genel Muayene',
    description: 'Kapsamlı sağlık kontrolü ve erken teşhis için düzenli muayene hizmetleri.',
  },
  {
    title: 'Aşılama',
    description: 'Evcil hayvanlarınızı hastalıklardan koruyan güncel aşı programları.',
  },
  {
    title: 'Diş Bakımı',
    description: 'Profesyonel diş temizliği ve ağız sağlığı hizmetleri.',
  },
  {
    title: 'Laboratuvar',
    description: 'Kan testleri, idrar analizleri ve diğer tanı testleri.',
  },
  {
    title: 'Cerrahi Operasyonlar',
    description: 'Sterilizasyon, kısırlaştırma ve diğer cerrahi müdahaleler.',
  },
  {
    title: 'Acil Servis',
    description: '7/24 acil durumlar için hazır veteriner hekimlerimiz.',
  },
  {
    title: 'Görüntüleme',
    description: 'Röntgen, ultrason ve diğer görüntüleme hizmetleri.',
  },
  {
    title: 'Eczane',
    description: 'Reçeteli ve reçetesiz veteriner ilaçları.',
  },
];

const DEFAULT_CONTENT = {
  title: 'Kapsamlı Veteriner Hizmetleri',
  subtitle: 'Evcil hayvanlarınızın sağlığı için ihtiyaç duyduğunuz tüm hizmetleri sunuyoruz.',
};

export default function VeterinaryClinics() {
  const { bgImage: heroImage } = useHeroItem('/VeterinaryClinics');
  const [services, setServices] = useState<ClinicService[]>(fallbackServices);
  const [content, setContent] = useState(DEFAULT_CONTENT);

  useEffect(() => {
    fetch(`${API_BASE}/clinic-services`)
      .then((res) => res.json())
      .then((data) => {
        if (!Array.isArray(data)) return;
        const normalized = data
          .filter((item: any) => item && item.isActive !== false)
          .sort((a: any, b: any) => (a?.order ?? 0) - (b?.order ?? 0));
        if (normalized.length > 0) setServices(normalized);
      })
      .catch(() => {});

    fetch(`${API_BASE}/contact-info`)
      .then((res) => res.json())
      .then((data) => {
        if (!Array.isArray(data)) return;
        const map: Record<string, string> = {};
        data.forEach((item: any) => { map[item.key] = item.value; });
        setContent({
          title: map['clinics.title'] || DEFAULT_CONTENT.title,
          subtitle: map['clinics.subtitle'] || DEFAULT_CONTENT.subtitle,
        });
      })
      .catch(() => {});
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section className="relative h-[55vh] sm:h-[60vh] min-h-[360px] sm:min-h-[400px] flex items-center overflow-hidden -mt-20 lg:-mt-24 pt-20 lg:pt-24">
        <div className="absolute inset-0">
          <PageHeroMedia src={heroImage} alt="Veteriner Klinikleri" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent"></div>
        </div>
        
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="max-w-2xl">
            <span className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 bg-[#35B5AA]/20 text-[#35B5AA] font-semibold rounded-full text-xs sm:text-sm mb-3 sm:mb-4 backdrop-blur-sm border border-[#35B5AA]/30">
              VETERİNER KLİNİKLERİ
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 sm:mb-6 leading-tight">
              Dostlarınız İçin
              <span className="text-[#35B5AA]"> Profesyonel Bakım</span>
            </h1>
            <p className="text-base sm:text-lg text-white/80 mb-6 sm:mb-8 leading-relaxed">
              Modern ekipmanlarımız ve uzman veteriner kadromuzla evcil hayvanlarınıza 
              en kaliteli sağlık hizmetini sunuyoruz.
            </p>
            <div className="flex flex-wrap gap-3 sm:gap-4">
              <a href="#services" className="bg-[#35B5AA] text-white px-5 sm:px-8 py-3 sm:py-4 rounded-full font-semibold hover:bg-[#2a9a90] transition-all hover:-translate-y-1 shadow-lg text-sm sm:text-base">
                Hizmetlerimiz
              </a>
              <Link href="/randevu" className="bg-white/10 backdrop-blur-sm text-white px-5 sm:px-8 py-3 sm:py-4 rounded-full font-semibold border border-white/30 hover:bg-white/20 transition-all text-sm sm:text-base">
                Randevu Al
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-12 sm:py-16 lg:py-20 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-10 sm:mb-12 lg:mb-16">
            <span className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 bg-[#35B5AA]/10 text-[#35B5AA] font-semibold rounded-full text-xs sm:text-sm mb-3 sm:mb-4">
              HİZMETLERİMİZ
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">
              {content.title}
            </h2>
            <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto">
              {content.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {services.map((service, index) => (
              <div
                key={service.id || index}
                className="bg-white rounded-2xl p-5 sm:p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 border border-gray-100 group"
              >
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden border border-gray-100 bg-gray-50 flex items-center justify-center mb-3 sm:mb-4">
                  {service.image ? (
                    <img src={getImageSrc(service.image)} alt={service.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#35B5AA] to-[#2a9a90] text-white font-bold text-xl flex items-center justify-center">
                      {index + 1}
                    </div>
                  )}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-2 group-hover:text-[#35B5AA] transition-colors break-words">
                  {service.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed break-words">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us removed per request */}
    </>
  );
}
