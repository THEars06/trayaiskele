"use client";

import { useEffect, useState } from "react";
import { API_BASE, getImageSrc } from "@/lib/api";

interface ServiceItem {
  id: string;
  title: string;
  description: string;
  image?: string;
  order: number;
  isActive: boolean;
}

const DEFAULT_CONTENT = {
  title: "Kapsamlı Veteriner Hizmetleri",
  subtitle: "Evcil hayvanlarınızın sağlığı için ihtiyaç duyduğunuz tüm hizmetleri sunuyoruz.",
};

const fallbackServices: ServiceItem[] = [
  { id: "1", title: "Genel Muayene", description: "Kapsamlı sağlık kontrolü ve erken teşhis için düzenli muayene hizmetleri.", image: "/C4DD5F22-71C2-45DA-AFFE-41D77A9C4E6F.jpg", order: 1, isActive: true },
  { id: "2", title: "Aşılama", description: "Evcil hayvanlarınızı hastalıklardan koruyan güncel aşı programları.", image: "/C4DD5F22-71C2-45DA-AFFE-41D77A9C4E6F.jpg", order: 2, isActive: true },
  { id: "3", title: "Diş Bakımı", description: "Profesyonel diş temizliği ve ağız sağlığı hizmetleri.", image: "/C4DD5F22-71C2-45DA-AFFE-41D77A9C4E6F.jpg", order: 3, isActive: true },
  { id: "4", title: "Laboratuvar", description: "Kan testleri, idrar analizleri ve diğer tanı testleri.", image: "/C4DD5F22-71C2-45DA-AFFE-41D77A9C4E6F.jpg", order: 4, isActive: true },
  { id: "5", title: "Cerrahi Operasyonlar", description: "Sterilizasyon, kısırlaştırma ve diğer cerrahi müdahaleler.", image: "/C4DD5F22-71C2-45DA-AFFE-41D77A9C4E6F.jpg", order: 5, isActive: true },
  { id: "6", title: "Acil Servis", description: "7/24 acil durumlar için hazır veteriner hekimlerimiz.", image: "/C4DD5F22-71C2-45DA-AFFE-41D77A9C4E6F.jpg", order: 6, isActive: true },
];

export default function Hizmetlerimiz() {
  const [services, setServices] = useState<ServiceItem[]>(fallbackServices);
  const [content, setContent] = useState(DEFAULT_CONTENT);

  useEffect(() => {
    fetch(`${API_BASE}/services`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setServices(data);
      })
      .catch(() => {});
    fetch(`${API_BASE}/contact-info`)
      .then((res) => res.json())
      .then((data) => {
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
    <>
      {/* Hero Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-gradient-to-br from-[#35B5AA]/10 to-white -mt-20 lg:-mt-24 pt-24 sm:pt-28 lg:pt-32">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 bg-[#35B5AA]/10 text-[#35B5AA] font-semibold rounded-full text-xs sm:text-sm mb-3 sm:mb-4">
              HİZMETLERİMİZ
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4 sm:mb-6">
              {content.title}
            </h1>
            <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
              {content.subtitle}
            </p>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {services.map((service, index) => (
              <div
                key={service.id || index}
                className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 shadow-sm"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden bg-gray-50 border border-gray-100 flex items-center justify-center flex-shrink-0">
                    {service.image ? (
                      <img src={getImageSrc(service.image)} alt={service.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300 text-xs">Logo</div>
                    )}
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-gray-900 break-words min-w-0 flex-1">
                    {service.title}
                  </h3>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed break-words">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
