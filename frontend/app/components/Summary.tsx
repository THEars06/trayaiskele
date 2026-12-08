'use client';

import { useSiteData } from '@/lib/SiteData';
import { cleanText } from '@/lib/api';
import { SERVICE_AREAS } from '../seo';

/**
 * "Kısaca" özet bölümü: hizmet, bölge ve iletişim bilgilerini düz metin olarak verir.
 * Arama motorları ve yapay zeka özetleri için net, doğrulanabilir bir bilgi bloğudur.
 * Tüm veriler panelden girilen gerçek içerikten gelir.
 */
const DAYS: Array<[string, string]> = [
  ['mondayHours', 'Pazartesi'],
  ['tuesdayHours', 'Salı'],
  ['wednesdayHours', 'Çarşamba'],
  ['thursdayHours', 'Perşembe'],
  ['fridayHours', 'Cuma'],
  ['saturdayHours', 'Cumartesi'],
  ['sundayHours', 'Pazar'],
];

function summarizeHours(c: Record<string, string>) {
  const groups: Array<{ days: string[]; value: string }> = [];
  for (const [key, label] of DAYS) {
    const value = cleanText(c[key]);
    if (!value) continue;
    const last = groups[groups.length - 1];
    if (last && last.value === value) last.days.push(label);
    else groups.push({ days: [label], value });
  }
  return groups.map((g) => `${g.days.length > 1 ? `${g.days[0]} – ${g.days[g.days.length - 1]}` : g.days[0]}: ${g.value}`);
}

const Summary = () => {
  const data = useSiteData();
  const contact = data.contact || {};
  const services = ((data.services || []) as Array<{ title: string }>).map((s) => cleanText(s.title)).filter(Boolean);
  const address = cleanText(contact.address);
  const phone = cleanText(contact.phone);
  const email = cleanText(contact.email);
  const hours = summarizeHours(contact);
  const areas = SERVICE_AREAS.map((a) => a.name).join(', ');

  return (
    <section id="ozet" className="py-14 sm:py-20 bg-white" aria-labelledby="ozet-baslik">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <h2 id="ozet-baslik" className="section-title text-[#111317] text-center mb-6">
            Çorlu&apos;da Kiralık İskele: Hizmetler, Bölge ve İletişim
          </h2>
          <p className="text-base sm:text-lg text-gray-700 leading-relaxed mb-8 text-center">
            Trakya İskele Metal, Çorlu (Tekirdağ) merkezli bir iskele kiralama firmasıdır. Cephe iskelesi kiralama,
            flanşlı (ringlock) iskele, kalıp altı ağır yük iskelesi (kalıp iskelesi), teleskopik dikme ve kiriş
            sistemleri, mobil tekerlekli iskele ve kule tipi iskele hizmetlerini kurulum, söküm ve mühendislik
            desteğiyle birlikte sunar.
          </p>
          <dl className="grid sm:grid-cols-2 gap-x-10 gap-y-5 bg-[#F8FAFC] border border-gray-200 rounded-2xl p-6 sm:p-8 text-sm sm:text-base">
            {services.length > 0 && (
              <div className="sm:col-span-2">
                <dt className="font-semibold text-[#111317]">Kiralama hizmetleri</dt>
                <dd className="text-gray-700">{services.join(' · ')}</dd>
              </div>
            )}
            <div>
              <dt className="font-semibold text-[#111317]">Hizmet bölgesi</dt>
              <dd className="text-gray-700">{areas}</dd>
            </div>
            {address && (
              <div>
                <dt className="font-semibold text-[#111317]">Adres</dt>
                <dd className="text-gray-700">{address}</dd>
              </div>
            )}
            {phone && (
              <div>
                <dt className="font-semibold text-[#111317]">Telefon</dt>
                <dd>
                  <a href={`tel:${phone.replace(/\s+/g, '')}`} className="text-[#B2151C] font-medium hover:underline">
                    {phone}
                  </a>
                </dd>
              </div>
            )}
            {email && (
              <div>
                <dt className="font-semibold text-[#111317]">E-posta</dt>
                <dd>
                  <a href={`mailto:${email}`} className="text-[#B2151C] font-medium hover:underline break-all">
                    {email}
                  </a>
                </dd>
              </div>
            )}
            {hours.length > 0 && (
              <div className="sm:col-span-2">
                <dt className="font-semibold text-[#111317]">Çalışma saatleri</dt>
                <dd className="text-gray-700">{hours.join(' · ')}</dd>
              </div>
            )}
            <div className="sm:col-span-2">
              <dt className="font-semibold text-[#111317]">Teklif için gerekli bilgiler</dt>
              <dd className="text-gray-700">
                Cephe uzunluğu, çalışma yüksekliği, proje konumu ve tahmini kiralama süresi.{' '}
                <a href="#contact" className="text-[#B2151C] font-medium hover:underline">
                  Kiralama teklifi alın
                </a>
                .
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
};

export default Summary;
