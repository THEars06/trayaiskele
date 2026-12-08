'use client';

import { useState, useEffect, useRef } from 'react';
import { API_BASE } from '@/lib/api';

interface TestimonialItem {
  id: string;
  name: string;
  petName: string;
  petType: string;
  rating: number;
  text: string;
  isActive: boolean;
  order: number;
  source?: string;
}

const fallbackTestimonials: TestimonialItem[] = [
  {
    id: '1',
    name: 'Murat Kaya',
    petName: 'Çorlu OSB Fabrika Projesi',
    petType: 'Kaya İnşaat',
    rating: 5,
    text: 'Trakya İskele Metal ile 12.000 m² dış cephe iskele kiralaması yaptık. Sevkiyat, kurulum hızı ve iş güvenliği disiplini kusursuzdu.',
    isActive: true,
    order: 1,
  },
  {
    id: '2',
    name: 'Selim Arslan',
    petName: 'Tekirdağ Konut Sitesi',
    petType: 'Arslan Yapı',
    rating: 5,
    text: 'Malzemelerin tamamı galvanizli ve TSE belgeli. Şantiye denetimlerinden hiçbir eksik çıkmadan geçtik, tüm projelerimizde ilk tercihimiz.',
    isActive: true,
    order: 2,
  },
  {
    id: '3',
    name: 'Hakan Demirtaş',
    petName: 'Çerkezköy Lojistik Merkezi',
    petType: 'Demirtaş Mühendislik',
    rating: 5,
    text: 'Kalıp altı ağır yük iskelesi ve mühendislik projelendirme desteğinde çok hızlı çözümler sundular. Kesinlikle tavsiye ediyorum.',
    isActive: true,
    order: 3,
  },
  {
    id: '4',
    name: 'Emre Yıldırım',
    petName: 'Edirne Ticaret Merkezi',
    petType: 'Yıldırım Taahhüt',
    rating: 5,
    text: 'Kurulum ve söküm ekibi son derece profesyonel ve zamanında çalışıyor. Şantiye takvimimiz hiç aksamadı.',
    isActive: true,
    order: 4,
  },
  {
    id: '5',
    name: 'Özgür Çelik',
    petName: 'Lüleburgaz Endüstriyel Tesis',
    petType: 'Çelik Yapı A.Ş.',
    rating: 5,
    text: 'Flanşlı iskele sistemleri karmaşık tesis yapımıza tam uyum sağladı. Fiyat-performans ve teknik destek açısından bölgenin en iyisi.',
    isActive: true,
    order: 5,
  },
];

const Testimonials = () => {
  const [offset, setOffset] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(fallbackTestimonials);

  useEffect(() => {
    fetch(`${API_BASE}/testimonials/combined`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setTestimonials(data);
      })
      .catch(() => {});
  }, []);

  const extendedTestimonials = [...testimonials, ...testimonials, ...testimonials];

  useEffect(() => {
    const interval = setInterval(() => {
      setOffset((prev) => prev - 1);
    }, 30);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const cardWidth = containerRef.current?.offsetWidth || 0;
    const singleSetWidth = (cardWidth / 3) * testimonials.length;

    if (singleSetWidth > 0 && Math.abs(offset) >= singleSetWidth) {
      setIsTransitioning(false);
      setOffset(0);
      setTimeout(() => {
        setIsTransitioning(true);
      }, 50);
    }
  }, [offset, testimonials.length]);

  return (
    <section id="testimonials" className="py-16 sm:py-20 lg:py-24 bg-[#111317] text-white relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-[#D91E26]/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-72 h-72 bg-[#D91E26]/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2 pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#D91E26]/15 border border-[#D91E26]/30 text-[#ff6b72] font-semibold rounded-full text-xs sm:text-sm tracking-wider uppercase mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D91E26]" />
            REFERANSLAR &amp; YORUMLAR
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight">
            Çözüm Ortaklarımız <span className="text-[#D91E26]">Ne Diyor?</span>
          </h2>
          <p className="text-base sm:text-lg text-gray-400">
            Trakya ve Marmara genelinde birlikte çalıştığımız inşaat ve sanayi firmalarının deneyimleri
          </p>
        </div>

        {/* Testimonials Slider */}
        <div className="max-w-7xl mx-auto relative overflow-hidden" ref={containerRef}>
          <div
            className="flex gap-5 sm:gap-6"
            style={{
              transform: `translateX(${offset}px)`,
              transition: isTransitioning ? 'none' : 'none',
            }}
          >
            {extendedTestimonials.map((testimonial, index) => (
              <div key={`${testimonial.id}-${index}`} className="w-[290px] sm:w-[350px] lg:w-[400px] flex-shrink-0">
                <div className="bg-[#181B22] rounded-2xl p-6 shadow-xl border border-white/10 hover:border-[#D91E26]/40 transition-all duration-300 h-full flex flex-col">
                  {/* Quote + Stars */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 bg-[#D91E26]/15 rounded-xl flex items-center justify-center">
                      <svg className="w-5 h-5 text-[#D91E26]" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                      </svg>
                    </div>
                    <div className="flex gap-1">
                      {[...Array(Math.max(1, Math.min(5, testimonial.rating || 5)))].map((_, i) => (
                        <svg key={i} className="w-4 h-4 text-[#F59E0B]" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                    </div>
                  </div>

                  {/* Text */}
                  <p
                    className="text-gray-300 leading-relaxed mb-6 flex-grow text-sm sm:text-base break-words"
                    style={{ display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
                  >
                    &ldquo;{testimonial.text}&rdquo;
                  </p>

                  {/* Author */}
                  <div className="flex items-center gap-3 pt-4 border-t border-white/10">
                    <div className="w-11 h-11 bg-gradient-to-br from-[#D91E26] to-[#B2151C] rounded-xl flex items-center justify-center text-white font-bold flex-shrink-0">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-white text-sm sm:text-base truncate">{testimonial.name}</h3>
                      <p className="text-xs sm:text-sm text-gray-400 truncate">
                        {[testimonial.petType, testimonial.petName].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
