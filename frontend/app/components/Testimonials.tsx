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

const fallbackTestimonials = [
  { id: '1', name: 'Ayşe Yıldız', petName: 'Pamuk', petType: 'Golden Retriever', rating: 5, text: 'Pet Town ekibi gerçekten harika! Pamuk\'un ameliyatı sonrasında gösterdikleri ilgi ve bakım inanılmazdı. Çok teşekkür ederiz!', isActive: true, order: 1 },
  { id: '2', name: 'Mehmet Kaya', petName: 'Minnoş', petType: 'British Shorthair', rating: 5, text: 'Yıllardır Minnoş\'u Pet Town\'a getiriyorum. Her zaman profesyonel ve sevgi dolu bir yaklaşım. Kesinlikle tavsiye ediyorum.', isActive: true, order: 2 },
  { id: '3', name: 'Fatma Demir', petName: 'Topaç', petType: 'Poodle', rating: 5, text: 'Acil bir durumda gece yarısı aradığımızda bile hemen yardımcı oldular. Gerçek bir aile gibi davranıyorlar.', isActive: true, order: 3 },
  { id: '4', name: 'Ali Öztürk', petName: 'Karamel', petType: 'Scottish Fold', rating: 5, text: 'Diğer kliniklerde çözemedikleri sorunu Pet Town\'da çözdüler. Dr. Elif Hanım gerçekten alanında uzman.', isActive: true, order: 4 },
  { id: '5', name: 'Zeynep Acar', petName: 'Boncuk', petType: 'Persian', rating: 5, text: 'Pet Town\'ın pet otelinde Boncuk\'u bıraktığımızda içim çok rahattı. Harika bir hizmet sunuyorlar.', isActive: true, order: 5 },
];

const Testimonials = () => {
  const [offset, setOffset] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(fallbackTestimonials);

  useEffect(() => {
    fetch(`${API_BASE}/testimonials/combined`)
      .then(res => res.json())
      .then(data => { if (Array.isArray(data) && data.length > 0) setTestimonials(data); })
      .catch(() => {});
  }, []);

  // Testimonials'ı 3 kez tekrarla (sonsuz döngü için)
  const extendedTestimonials = [...testimonials, ...testimonials, ...testimonials];

  // Sürekli akan animasyon
  useEffect(() => {
    const interval = setInterval(() => {
      setOffset((prev) => prev - 1);
    }, 30); // Hız ayarı (ne kadar küçükse o kadar hızlı)

    return () => clearInterval(interval);
  }, []);

  // Sonsuz döngü efekti
  useEffect(() => {
    const cardWidth = containerRef.current?.offsetWidth || 0;
    const singleSetWidth = (cardWidth / 3) * testimonials.length;

    if (Math.abs(offset) >= singleSetWidth) {
      setIsTransitioning(false);
      setOffset(0);
      
      setTimeout(() => {
        setIsTransitioning(true);
      }, 50);
    }
  }, [offset]);

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-gradient-to-b from-white to-gray-50 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute top-0 left-0 w-72 sm:w-96 h-72 sm:h-96 bg-[#35B5AA]/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-60 sm:w-80 h-60 sm:h-80 bg-[#35B5AA]/5 rounded-full blur-3xl translate-x-1/2 translate-y-1/2"></div>

      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12 lg:mb-16">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 sm:mb-6 leading-tight">
            Müşterilerimiz{' '}
            <span className="relative">
              <span className="relative z-10 text-[#35B5AA]">Ne Diyor?</span>
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 12" fill="none">
                <path d="M2 10C50 4 150 4 198 10" stroke="#35B5AA" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.3"/>
              </svg>
            </span>
          </h2>
          <p className="text-base sm:text-lg text-gray-600">
            Binlerce mutlu evcil hayvan sahibinin deneyimlerini dinleyin
          </p>
        </div>

        {/* Testimonials Slider - Infinite Scroll */}
        <div className="max-w-7xl mx-auto relative overflow-hidden" ref={containerRef}>
          <div 
            className="flex gap-4 sm:gap-6"
            style={{ 
              transform: `translateX(${offset}px)`,
              transition: isTransitioning ? 'none' : 'none'
            }}
          >
            {extendedTestimonials.map((testimonial, index) => (
              <div key={`${testimonial.id}-${index}`} className="w-[280px] sm:w-[340px] lg:w-[400px] flex-shrink-0">
                <div className="bg-white rounded-2xl p-4 sm:p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 h-full flex flex-col">
                  {/* Quote Icon */}
                  <div className="w-12 h-12 bg-[#35B5AA]/10 rounded-full flex items-center justify-center mb-4">
                    <svg className="w-6 h-6 text-[#35B5AA]" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                    </svg>
                  </div>

                  {/* Rating */}
                  <div className="flex gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <svg key={i} className="w-5 h-5 text-[#FFD56B]" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>

                  {/* Testimonial Text */}
                  <p
                    className="text-gray-700 leading-relaxed mb-6 flex-grow break-words"
                    style={{ display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
                  >
                    "{testimonial.text}"
                  </p>

                  {/* Author Info */}
                  <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
                    <div className="w-12 h-12 bg-gradient-to-br from-[#35B5AA] to-[#2a9a90] rounded-full flex items-center justify-center text-white font-bold">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">{testimonial.name}</h4>
                      <p className="text-sm text-gray-500">
                        {testimonial.petType} - {testimonial.petName}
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
