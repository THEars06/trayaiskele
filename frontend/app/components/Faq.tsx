'use client';

import { useState, useEffect } from 'react';
import { API_BASE } from '@/lib/api';
import { useSiteData } from '@/lib/SiteData';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  order: number;
  isActive: boolean;
}

const fallbackFaqs: FaqItem[] = [
  {
    id: '1',
    question: 'İskele kiralama süresi en az ne kadar olabilir?',
    answer:
      'Projenizin ihtiyacına göre haftalık, aylık veya uzun dönemli kiralama seçenekleri sunuyoruz. Kiralama süresi şantiye programınıza göre esnek şekilde uzatılabilir.',
    order: 1,
    isActive: true,
  },
  {
    id: '2',
    question: 'Kurulum, söküm ve nakliye hizmetini siz mi sağlıyorsunuz?',
    answer:
      'Evet. İsteğe bağlı olarak kendi araç filomuzla şantiyenize sevkiyat yapıyor, MYK belgeli uzman ekiplerimizle güvenli kurulum ve iş bitiminde söküm işlemlerini eksiksiz tamamlıyoruz.',
    order: 2,
    isActive: true,
  },
  {
    id: '3',
    question: 'İskele sistemleriniz TSE ve iş güvenliği standartlarına uygun mu?',
    answer:
      'Tüm dış cephe, flanşlı ve kalıp altı iskele sistemlerimiz TS EN 12810 ve TS EN 12811 standartlarına uygun, sıcak daldırma galvanizli ve sertifikalı ekipmanlardan oluşmaktadır.',
    order: 3,
    isActive: true,
  },
  {
    id: '4',
    question: 'Fiyat teklifi almak için hangi bilgileri paylaşmalıyım?',
    answer:
      'Cephe uzunluğu, çalışma yüksekliği, proje konumu ve tahmini kiralama süresini bizimle paylaşmanız yeterlidir. Mühendislik ekibimiz aynı gün içinde detaylı metraj ve teklif hazırlar.',
    order: 4,
    isActive: true,
  },
  {
    id: '5',
    question: 'Hangi bölgelere hizmet veriyorsunuz?',
    answer:
      'Başta Tekirdağ, Çorlu, Çerkezköy, Edirne ve Kırklareli olmak üzere tüm Trakya ve Marmara Bölgesi genelinde hızlı sevkiyat ve saha desteği sağlıyoruz.',
    order: 5,
    isActive: true,
  },
];

const Faq = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const initialFaq = useSiteData().faq as FaqItem[] | undefined;
  const [faqs, setFaqs] = useState<FaqItem[]>(initialFaq && initialFaq.length > 0 ? initialFaq : fallbackFaqs);

  useEffect(() => {
    fetch(`${API_BASE}/faq`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setFaqs(data);
      })
      .catch(() => {});
  }, []);

  const toggleFaq = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="py-16 sm:py-20 lg:py-24 bg-[#F8FAFC] overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#D91E26]/10 text-[#B2151C] font-semibold rounded-full text-xs sm:text-sm tracking-wider uppercase mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D91E26]" />
            MERAK EDİLENLER
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-[#111317] mb-4 leading-tight">
            Sıkça Sorulan <span className="text-[#D91E26]">Sorular</span>
          </h2>
          <p className="text-base sm:text-lg text-gray-600">
            İskele kiralama, kurulum ve projelendirme süreçleri hakkında en çok sorulan sorular.
          </p>
        </div>

        {/* FAQ List */}
        <div className="max-w-4xl mx-auto space-y-3 sm:space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={faq.id || index}
              className={`bg-white rounded-2xl border transition-all duration-300 overflow-hidden ${
                openIndex === index
                  ? 'border-[#D91E26]/40 shadow-lg'
                  : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
              }`}
            >
              <button
                onClick={() => toggleFaq(index)}
                className="w-full px-5 sm:px-7 py-5 flex items-center justify-between gap-4 text-left"
              >
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 transition-colors ${
                      openIndex === index
                        ? 'bg-[#D91E26] text-white'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    0{index + 1}
                  </span>
                  <h3 className="text-sm sm:text-base lg:text-lg font-semibold text-[#111317] break-words min-w-0">
                    {faq.question}
                  </h3>
                </div>

                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
                    openIndex === index
                      ? 'bg-[#D91E26]/10 text-[#D91E26] rotate-180'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </button>

              <div
                className={`overflow-hidden transition-all duration-300 ${
                  openIndex === index ? 'max-h-96' : 'max-h-0'
                }`}
              >
                <div className="px-5 sm:px-7 pb-5 pl-16 sm:pl-[76px]">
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
          <p className="text-sm sm:text-base text-gray-600 mb-4">
            Farklı bir sorunuz veya teknik talebiniz mi var?
          </p>
          <a
            href="#contact"
            className="inline-flex items-center gap-3 bg-[#D91E26] hover:bg-[#B2151C] text-white px-6 py-3 rounded-xl font-semibold shadow-lg shadow-[#D91E26]/25 transition-all duration-300 text-sm sm:text-base"
          >
            <span>Bize Ulaşın</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
};

export default Faq;
