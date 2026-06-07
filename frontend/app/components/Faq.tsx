'use client';

import { useState, useEffect } from 'react';
import { API_BASE } from '@/lib/api';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  order: number;
  isActive: boolean;
}

const fallbackFaqs = [
  { id: '1', question: 'Randevu almak için ne yapmalıyım?', answer: 'Randevu almak için telefon üzerinden bizi arayabilir veya web sitemizdeki iletişim formunu doldurabilirsiniz. Acil durumlar için 7/24 hizmet vermekteyiz.', order: 1, isActive: true },
  { id: '2', question: 'Acil durumlar için hizmet veriyor musunuz?', answer: 'Evet, 7/24 acil veteriner hizmeti sunuyoruz. Acil durumlarda hemen bizimle iletişime geçebilirsiniz.', order: 2, isActive: true },
  { id: '3', question: 'Hangi ödeme yöntemlerini kabul ediyorsunuz?', answer: 'Nakit, kredi kartı ve banka kartı ödemelerini kabul ediyoruz. Ayrıca taksit imkanları da mevcuttur.', order: 3, isActive: true },
  { id: '4', question: 'Evcil hayvanımı ilk defa getiriyorum, ne yapmalıyım?', answer: 'İlk ziyarette evcil dostunuzun önceki tıbbi kayıtlarını (varsa) yanınızda getirin. Veterinerimiz detaylı bir muayene yapacak ve gerekli aşı takvimini oluşturacaktır.', order: 4, isActive: true },
  { id: '5', question: 'Aşı ve parazit programları nasıl işliyor?', answer: 'Evcil dostunuzun yaşına ve türüne göre özel aşı ve parazit programları oluşturuyoruz. Randevu esnasında detaylı bilgi verilecektir.', order: 5, isActive: true },
  { id: '6', question: 'Pet oteli hizmetiniz var mı?', answer: 'Evet, modern ve konforlu pet otelimizde evcil dostlarınıza profesyonel bakım hizmeti sunuyoruz. Kameralarla 7/24 takip edilmektedir.', order: 6, isActive: true },
];

const Faq = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [faqs, setFaqs] = useState<FaqItem[]>(fallbackFaqs);

  useEffect(() => {
    fetch(`${API_BASE}/faq`)
      .then(res => res.json())
      .then(data => { if (Array.isArray(data) && data.length > 0) setFaqs(data); })
      .catch(() => {});
  }, []);

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-12 sm:py-16 lg:py-20 bg-gradient-to-b from-white to-gray-50 overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12 lg:mb-16">
          {/* Title */}
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 sm:mb-6 leading-tight">
            Sıkça Sorulan{' '}
            <span className="relative">
              <span className="relative z-10 text-[#35B5AA]">Sorular</span>
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 12" fill="none">
                <path d="M2 10C50 4 150 4 198 10" stroke="#35B5AA" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.3"/>
              </svg>
            </span>
          </h2>

          <p className="text-base sm:text-lg text-gray-600">
            Merak ettiğiniz her şey burada! Aklınıza takılan başka sorular için bizimle iletişime geçin.
          </p>
        </div>

        {/* FAQ List */}
        <div className="max-w-4xl mx-auto space-y-3 sm:space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-white rounded-xl sm:rounded-2xl border border-gray-200 overflow-hidden transition-all duration-300 hover:shadow-lg"
            >
              <button
                onClick={() => toggleFaq(index)}
                className="w-full px-4 sm:px-6 lg:px-8 py-4 sm:py-5 lg:py-6 flex items-center justify-between gap-3 sm:gap-4 text-left transition-colors duration-300"
              >
                <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0">
                  <div className="mt-1 sm:mt-3 w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center flex-shrink-0">
                    <svg 
                      className="w-4 h-4 sm:w-5 sm:h-5 text-[#35B5AA]" 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        strokeWidth={2} 
                        d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" 
                      />
                    </svg>
                  </div>
                  <h3 className="text-sm sm:text-base lg:text-lg font-semibold text-gray-900 pr-2 sm:pr-4 break-words min-w-0">
                    {faq.question}
                  </h3>
                </div>
                
                <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#35B5AA]/10 flex items-center justify-center flex-shrink-0 transition-transform duration-300 ${openIndex === index ? 'rotate-180' : ''}`}>
                  <svg 
                    className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#35B5AA]" 
                    fill="none" 
                    stroke="currentColor" 
                    viewBox="0 0 24 24"
                  >
                    <path 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      strokeWidth={2} 
                      d="M19 9l-7 7-7-7" 
                    />
                  </svg>
                </div>
              </button>

              <div
                className={`overflow-hidden transition-all duration-300 ${
                  openIndex === index ? 'max-h-96' : 'max-h-0'
                }`}
              >
                <div className="px-4 sm:px-6 lg:px-8 pb-4 sm:pb-6 pl-12 sm:pl-16 lg:pl-[72px]">
                  <p className="text-sm sm:text-base text-gray-600 leading-relaxed break-words">
                    {faq.answer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center mt-10 sm:mt-12">
          <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
            Sorunuzun cevabını bulamadınız mı?
          </p>
          <button className="inline-flex items-center gap-3 bg-[#35B5AA] text-white px-5 sm:px-6 py-2.5 sm:py-3 rounded-full font-semibold shadow-lg shadow-[#35B5AA]/25 transition-all duration-300 hover:shadow-xl text-sm sm:text-base">
            Bize Ulaşın
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
};

export default Faq;