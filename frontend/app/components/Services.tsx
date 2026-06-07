'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { API_BASE, getImageSrc } from '@/lib/api';

interface ServiceItem {
  id: string;
  title: string;
  description: string;
  image?: string;
  order: number;
  isActive: boolean;
}

const DEFAULT_CONTENT = {
  title: 'Dostlarınız İçin En İyi Bakım',
  subtitle: "Pet Town'da evcil hayvanlarınız için kapsamlı veteriner hizmetleri sunuyoruz. Modern ekipmanlar ve uzman kadromuzla yanınızdayız.",
};

const fallbackServices = [
  { id: '1', title: 'Genel Muayene', description: 'Kapsamlı sağlık kontrolü ve erken teşhis için düzenli muayene hizmetleri.', image: '/C4DD5F22-71C2-45DA-AFFE-41D77A9C4E6F.jpg', order: 1, isActive: true },
  { id: '2', title: 'Aşılama', description: 'Evcil hayvanlarınızı hastalıklardan koruyan güncel aşı programları.', image: '/C4DD5F22-71C2-45DA-AFFE-41D77A9C4E6F.jpg', order: 2, isActive: true },
  { id: '3', title: 'Diş Bakımı', description: 'Profesyonel diş temizliği ve ağız sağlığı hizmetleri.', image: '/C4DD5F22-71C2-45DA-AFFE-41D77A9C4E6F.jpg', order: 3, isActive: true },
  { id: '4', title: 'Laboratuvar', description: 'Kan testleri, idrar analizleri ve diğer tanı testleri.', image: '/C4DD5F22-71C2-45DA-AFFE-41D77A9C4E6F.jpg', order: 4, isActive: true },
  { id: '5', title: 'Cerrahi Operasyonlar', description: 'Sterilizasyon, kısırlaştırma ve diğer cerrahi müdahaleler.', image: '/C4DD5F22-71C2-45DA-AFFE-41D77A9C4E6F.jpg', order: 5, isActive: true },
  { id: '6', title: 'Acil Servis', description: '7/24 acil durumlar için hazır veteriner hekimlerimiz.', image: '/C4DD5F22-71C2-45DA-AFFE-41D77A9C4E6F.jpg', order: 6, isActive: true },
];

const Services = () => {
  const [services, setServices] = useState<ServiceItem[]>(fallbackServices);
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const visibleServices = services.slice(0, 3);

  useEffect(() => {
    fetch(`${API_BASE}/services`)
      .then(res => res.json())
      .then(data => { if (Array.isArray(data) && data.length > 0) setServices(data); })
      .catch(() => {});
    fetch(`${API_BASE}/contact-info`)
      .then(res => res.json())
      .then(data => {
        if (!Array.isArray(data)) return;
        const map: Record<string, string> = {};
        data.forEach((item: any) => { map[item.key] = item.value; });
        setContent({
          title: map['services.title'] || DEFAULT_CONTENT.title,
          subtitle: map['services.subtitle'] || DEFAULT_CONTENT.subtitle,
        });
      })
      .catch(() => {});
  }, []);
  return (
    <section id="services" className="section bg-gray-50">
      <div className="container">
        {/* Section Header */}
        <div className="text-center mb-8 sm:mb-12">
          <span className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 bg-[#35B5AA]/10 text-[#35B5AA] font-semibold rounded-full text-xs sm:text-sm mb-3 sm:mb-4">
            HİZMETLERİMİZ
          </span>
          <h2 className="section-title">
            {content.title}
          </h2>
          <p className="section-subtitle max-w-3xl mx-auto">
            {content.subtitle}
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {visibleServices.map((service, index) => (
            <div key={service.id || index} className="bg-white rounded-2xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gray-50 border border-gray-100 overflow-hidden flex items-center justify-center flex-shrink-0">
                  {service.image ? (
                    <img src={getImageSrc(service.image)} alt={service.title} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-gray-300 text-xs">Logo</span>
                  )}
                </div>
                <h3 className="text-sm sm:text-base font-semibold text-gray-800 break-words min-w-0 flex-1">{service.title}</h3>
              </div>
              <p className="text-sm text-gray-600 leading-relaxed break-words">{service.description}</p>
            </div>
          ))}
        </div>

        <div className="flex justify-center mt-8 sm:mt-10">
          <Link href="/services" className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#35B5AA] rounded-xl hover:bg-[#2a9a90] transition-colors">
            Daha fazla hizmet
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Services;
