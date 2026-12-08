'use client';

import { useState, useEffect } from 'react';
import { API_BASE, getImageSrc, getImageAlt, cleanText, titleAlt } from '@/lib/api';
import Image from 'next/image';
import { useSiteData } from '@/lib/SiteData';

interface ServiceItem {
  id: string;
  title: string;
  description: string;
  image?: string;
  order: number;
  isActive: boolean;
}

const DEFAULT_CONTENT = {
  title: 'Kiralık İskele ve Kalıp Sistemleri',
  subtitle:
    "Trakya İskele Metal olarak Çorlu, Tekirdağ ve Trakya'da konut, ticari yapı ve endüstriyel projeleriniz için cephe iskelesi, flanşlı iskele ve kalıp iskelesi kiralama hizmeti veriyoruz.",
};

const fallbackServices: ServiceItem[] = [
  {
    id: '1',
    title: 'Güvenlikli Dış Cephe İskelesi (H Tipi)',
    description:
      'TS EN 12810 belgeli, hızlı kurulumlu, çift korkuluklu ve çelik yürüme platformlu dış cephe çalışma iskelesi kiralama.',
    image: '/img/scaffolding-facade.jpg',
    order: 1,
    isActive: true,
  },
  {
    id: '2',
    title: 'Flanşlı (Ringlock) İskele Sistemleri',
    description:
      'Endüstriyel tesisler, rafineriler ve karmaşık mimari cepheler için çok yönlü bağlantı imkanı sunan modüler flanşlı iskele.',
    image: '/img/scaffolding-ringlock.jpg',
    order: 2,
    isActive: true,
  },
  {
    id: '3',
    title: 'Kalıp Altı Ağır Yük İskelesi',
    description:
      'Köprü, viyadük, yüksek tavanlı döşeme ve kiriş betonları için yüksek taşıma kapasiteli kalıp altı taşıyıcı iskele sistemleri.',
    image: '/img/scaffolding-shoring.jpg',
    order: 3,
    isActive: true,
  },
  {
    id: '4',
    title: 'Teleskopik Dikme & Kiriş Sistemleri',
    description:
      'Farklı kat yüksekliklerine kolayca ayarlanabilen galvanizli teleskopik dikmeler ve H20 ahşap kiriş kiralama çözümleri.',
    image: '/img/scaffolding-props.jpg',
    order: 4,
    isActive: true,
  },
  {
    id: '5',
    title: 'Mobil Tekerlekli İskele Kiralama',
    description:
      'İç ve dış mekan bakım, montaj ve tesisat işleri için kilitlenebilir tekerlekli, pratik ve güvenli mobil çalışma kuleleri.',
    image: '/img/scaffolding-mobile.jpg',
    order: 5,
    isActive: true,
  },
  {
    id: '6',
    title: 'Kurulum, Söküm & Mühendislik Desteği',
    description:
      'Mesleki yeterlilik belgeli saha ekiplerimizle proje çizimi, statik hesap, nakliye, montaj ve demontaj hizmetleri.',
    image: '/img/scaffolding-about.jpg',
    order: 6,
    isActive: true,
  },
];

const Services = () => {
  const initial = useSiteData();
  const [services, setServices] = useState<ServiceItem[]>(
    initial.services && initial.services.length > 0 ? (initial.services as ServiceItem[]) : fallbackServices,
  );
  const [content, setContent] = useState({
    title: initial.contact?.['services.title'] || DEFAULT_CONTENT.title,
    subtitle: initial.contact?.['services.subtitle'] || DEFAULT_CONTENT.subtitle,
  });

  useEffect(() => {
    fetch(`${API_BASE}/services`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const active = data.filter((s: ServiceItem) => s.isActive !== false);
          if (active.length > 0) setServices(active);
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
        setContent({
          title: map['services.title'] || DEFAULT_CONTENT.title,
          subtitle: map['services.subtitle'] || DEFAULT_CONTENT.subtitle,
        });
      })
      .catch(() => {});
  }, []);

  const visibleServices = services.slice(0, 6);

  return (
    <section id="services" className="section bg-[#F8FAFC]">
      <div className="container">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#D91E26]/10 text-[#B2151C] font-semibold rounded-full text-xs sm:text-sm tracking-wider uppercase mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D91E26]" />
            SİSTEMLER &amp; HİZMETLER
          </span>
          <h2 className="section-title text-[#111317]">{content.title}</h2>
          <p className="section-subtitle">{content.subtitle}</p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {visibleServices.map((service, index) => (
            <div
              key={service.id || index}
              className="group bg-white rounded-2xl border border-gray-200/80 overflow-hidden shadow-sm hover:shadow-xl hover:border-[#D91E26]/30 hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
            >
              {/* Image */}
              <div className="relative h-52 bg-[#111317] overflow-hidden">
                {service.image ? (
                  <Image
                    src={getImageSrc(service.image)}
                    alt={getImageAlt(service.image, titleAlt(service.title))}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    quality={70}
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-[#181B22] text-gray-500 text-sm font-medium">
                    TRAKYA İSKELE METAL
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#111317]/75 via-transparent to-transparent" />
                <span className="absolute top-4 left-4 inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[#D91E26] text-white font-bold text-xs shadow-lg">
                  0{index + 1}
                </span>
              </div>

              {/* Body */}
              <div className="p-6 flex flex-col flex-grow">
                <h3 className="text-lg font-bold text-[#111317] mb-2.5 group-hover:text-[#D91E26] transition-colors break-words">
                  {service.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed mb-5 flex-grow break-words">
                  {service.description || `${cleanText(service.title)} için ölçü, süre ve proje konumunu paylaşın; kiralama teklifinizi hazırlayalım.`}
                </p>
                <a
                  href="#contact"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#D91E26] hover:text-[#B2151C] group/link pt-3 border-t border-gray-100"
                >
                  <span>Kiralama Teklifi Al</span>
                  <svg
                    className="w-4 h-4 transition-transform group-hover/link:translate-x-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="flex justify-center mt-12">
          <a
            href="#contact"
            className="inline-flex items-center gap-3 px-7 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#111317] hover:bg-[#D91E26] rounded-xl shadow-lg transition-all duration-300"
          >
            <span>Projeniz İçin Özel Teklif İsteyin</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
};

export default Services;
