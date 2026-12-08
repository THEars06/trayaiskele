'use client';

import { useState, useEffect } from 'react';
import { API_BASE } from '@/lib/api';
import { useSiteData } from '@/lib/SiteData';

interface ContactInfoItem {
  key: string;
  value: string;
}

const FALLBACK: Record<string, string> = {
  phone: '',
  phone2: '',
  email: 'info@trakyaiskelemetal.com',
  email2: '',
  address: '',
  mondayHours: '08:00 - 18:30',
  tuesdayHours: '08:00 - 18:30',
  wednesdayHours: '08:00 - 18:30',
  thursdayHours: '08:00 - 18:30',
  fridayHours: '08:00 - 18:30',
  saturdayHours: '08:30 - 15:00',
  sundayHours: 'Kapalı',
  mapEmbed:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d192698.60017805456!2d27.7176076!3d41.1591642!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14b4e095a93e2e3d%3A0x60c0f9c92a5d0!2zw4dvcmx1LCBUZWtpcmRhxJ8!5e0!3m2!1str!2str!4v1704198012345!5m2!1str!2str',
};

const EMPTY_FORM = {
  name: '',
  phone: '',
  email: '',
  subject: 'İskele Kiralama Teklifi',
  message: '',
};

const normalizeWaPhone = (raw: string) => {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 11 && digits.startsWith('0')) return `90${digits.slice(1)}`;
  if (digits.length === 10 && digits.startsWith('5')) return `90${digits}`;
  return digits;
};

const Contact = () => {
  const initialContact = useSiteData().contact;
  const [info, setInfo] = useState<Record<string, string>>({ ...FALLBACK, ...(initialContact || {}) });
  const [wpSettings, setWpSettings] = useState<{ phone: string; message: string } | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [formState, setFormState] = useState<'idle' | 'sending' | 'done'>('idle');

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/contact-info`).then((r) => r.json()).catch(() => []),
      fetch(`${API_BASE}/site-settings`).then((r) => r.json()).catch(() => []),
    ])
      .then(([contactData, settingsList]) => {
        const map: Record<string, string> = { ...FALLBACK };
        if (Array.isArray(contactData)) {
          contactData.forEach((item: ContactInfoItem) => {
            if (item.value) map[item.key] = item.value;
          });
        }

        const getSetting = (k: string) =>
          Array.isArray(settingsList) ? settingsList.find((s: ContactInfoItem) => s.key === k)?.value ?? '' : '';

        const mapEmbed = getSetting('map_embed');
        if (mapEmbed) map.mapEmbed = mapEmbed;
        setInfo(map);

        const phone = normalizeWaPhone(
          getSetting('wp_phone') || map.whatsapp || map.phone,
        );
        const message =
          getSetting('wp_message') || 'Merhaba! Adım: {name}, Telefon: {phone}, Konu: {service}\nMesaj: {note}';
        if (phone) setWpSettings({ phone, message });
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    setFormState('sending');

    if (wpSettings) {
      const msg = wpSettings.message
        .replace('{name}', form.name)
        .replace('{phone}', form.phone)
        .replace('{service}', form.subject)
        .replace('{note}', form.message || '')
        .replace(/{date}/g, '')
        .replace(/{time}/g, '')
        .replace(/{petName}/g, '')
        .replace(/{petType}/g, '')
        .replace(/\s{2,}/g, ' ')
        .trim();
      window.open(`https://wa.me/${wpSettings.phone}?text=${encodeURIComponent(msg)}`, '_blank');
    }

    try {
      await fetch(`${API_BASE}/appointments/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          email: form.email,
          service: form.subject,
          note: form.message,
          source: 'web',
        }),
      });
    } catch {
      /* hata olsa da devam et */
    }

    setFormState('done');
  };

  const set = (k: keyof typeof EMPTY_FORM, v: string) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <section id="contact" className="py-16 sm:py-20 lg:py-24 bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#D91E26]/10 text-[#B2151C] font-semibold rounded-full text-xs sm:text-sm tracking-wider uppercase mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D91E26]" />
            TEKLİF &amp; İLETİŞİM
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-[#111317] mb-4 leading-tight">
            Projeniz İçin <span className="text-[#D91E26]">Teklif Alın</span>
          </h2>
          <p className="text-base sm:text-lg text-gray-600">
            İskele kiralama, kurulum ve mühendislik talepleriniz için hemen bizimle iletişime geçin
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 sm:gap-10 lg:gap-12 items-start">
          {/* Contact Form */}
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-xl p-6 sm:p-8 lg:p-10 border border-gray-200/80">
            <h3 className="text-xl sm:text-2xl font-bold text-[#111317] mb-2">Hızlı Teklif Formu</h3>
            {wpSettings && (
              <p className="text-sm text-gray-500 mb-6 flex items-center gap-1.5">
                <svg className="w-4 h-4 text-[#25D366]" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
                Gönder butonuna basınca WhatsApp hattımız otomatik açılır
              </p>
            )}

            {formState === 'done' ? (
              <div className="text-center py-10">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h4 className="text-xl font-bold text-[#111317] mb-2">Talebiniz Alındı!</h4>
                <p className="text-gray-500 mb-6">Ekibimiz en kısa sürede sizinle iletişime geçecektir.</p>
                <button
                  onClick={() => {
                    setForm({ ...EMPTY_FORM });
                    setFormState('idle');
                  }}
                  className="text-sm font-semibold text-[#D91E26] hover:underline"
                >
                  Yeni teklif talebi gönder
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5 mt-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Adınız / Firma <span className="text-[#D91E26]">*</span>
                    </label>
                    <input
                      required
                      value={form.name}
                      onChange={(e) => set('name', e.target.value)}
                      type="text"
                      placeholder="Ad Soyad veya Firma Adı"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D91E26] focus:border-transparent transition-all text-sm sm:text-base"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Telefonunuz <span className="text-[#D91E26]">*</span>
                    </label>
                    <input
                      required
                      value={form.phone}
                      onChange={(e) => set('phone', e.target.value)}
                      type="tel"
                      placeholder="+90 5XX XXX XX XX"
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D91E26] focus:border-transparent transition-all text-sm sm:text-base"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">E-posta</label>
                  <input
                    value={form.email}
                    onChange={(e) => set('email', e.target.value)}
                    type="email"
                    placeholder="ornek@firma.com"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D91E26] focus:border-transparent transition-all text-sm sm:text-base"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Talep Konusu</label>
                  <select
                    aria-label="Talep konusu"
                    value={form.subject}
                    onChange={(e) => set('subject', e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D91E26] focus:border-transparent transition-all text-sm sm:text-base"
                  >
                    <option>İskele Kiralama Teklifi</option>
                    <option>Dış Cephe İskelesi</option>
                    <option>Kalıp Altı &amp; Flanşlı İskele</option>
                    <option>Kurulum / Söküm &amp; Mühendislik</option>
                    <option>Genel Bilgi</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Proje Detayları / Mesajınız</label>
                  <textarea
                    value={form.message}
                    onChange={(e) => set('message', e.target.value)}
                    rows={4}
                    placeholder="Tahmini metraj (m²), şantiye konumu ve kiralama süresi..."
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D91E26] focus:border-transparent transition-all resize-none text-sm sm:text-base"
                  />
                </div>

                <button
                  type="submit"
                  disabled={formState === 'sending'}
                  className="inline-flex items-center gap-3 bg-[#D91E26] hover:bg-[#B2151C] text-white px-6 py-3.5 rounded-xl font-semibold shadow-lg shadow-[#D91E26]/25 transition-all duration-300 w-full justify-center disabled:opacity-60 text-sm sm:text-base"
                >
                  {formState === 'sending' ? (
                    <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  )}
                  {formState === 'sending'
                    ? 'Gönderiliyor...'
                    : wpSettings
                    ? 'Teklif Talebini WhatsApp ile Gönder'
                    : 'Teklif Talebi Gönder'}
                </button>
              </form>
            )}
          </div>

          {/* Contact Info */}
          <div className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-4 sm:gap-5">
              <div className="bg-gradient-to-br from-[#D91E26] to-[#B2151C] rounded-2xl p-6 text-white shadow-lg">
                <div className="w-11 h-11 bg-white/15 rounded-xl flex items-center justify-center mb-4">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <h4 className="font-semibold text-base mb-1.5">Telefon</h4>
                <a href={`tel:${(info.phone || '').replace(/\s+/g, '')}`} className="text-sm sm:text-base text-white/90 hover:text-white block break-words">
                  {info.phone}
                </a>
                {info.phone2 && (
                  <a href={`tel:${info.phone2.replace(/\s+/g, '')}`} className="text-sm sm:text-base text-white/90 hover:text-white block break-words mt-0.5">
                    {info.phone2}
                  </a>
                )}
              </div>

              <div className="bg-gradient-to-br from-[#111317] to-[#1E222B] rounded-2xl p-6 text-white shadow-lg border border-white/10">
                <div className="w-11 h-11 bg-[#D91E26]/20 rounded-xl flex items-center justify-center mb-4">
                  <svg className="w-5 h-5 text-[#ff6b72]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h4 className="font-semibold text-base mb-1.5">E-posta</h4>
                <a href={`mailto:${info.email}`} className="text-sm sm:text-base text-gray-200 hover:text-white block break-all">
                  {info.email}
                </a>
                {info.email2 && (
                  <a href={`mailto:${info.email2}`} className="text-sm sm:text-base text-gray-200 hover:text-white block break-all mt-0.5">
                    {info.email2}
                  </a>
                )}
              </div>
            </div>

            {/* Address */}
            <div className="bg-[#F8FAFC] rounded-2xl p-6 border border-gray-200/80">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-[#D91E26]/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-[#D91E26]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-[#111317] text-base mb-1">Adres &amp; Depo</h4>
                  <p className="text-sm sm:text-base text-gray-600 leading-relaxed whitespace-pre-line break-words">
                    {info.address}
                  </p>
                </div>
              </div>
            </div>

            {/* Working Hours */}
            <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-200/80">
              <h4 className="font-bold text-[#111317] text-base mb-4 flex items-center gap-3">
                <span className="w-9 h-9 bg-[#111317] text-white rounded-xl flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </span>
                Çalışma Saatleri
              </h4>
              <div className="space-y-2">
                {[
                  ['Pazartesi', 'mondayHours'],
                  ['Salı', 'tuesdayHours'],
                  ['Çarşamba', 'wednesdayHours'],
                  ['Perşembe', 'thursdayHours'],
                  ['Cuma', 'fridayHours'],
                  ['Cumartesi', 'saturdayHours'],
                  ['Pazar', 'sundayHours'],
                ].map(([label, key]) => (
                  <div key={key} className="flex justify-between items-center gap-3 py-1.5 border-b border-gray-100 last:border-b-0">
                    <span className="text-sm text-gray-600">{label}</span>
                    <span className="text-sm font-semibold text-[#111317] text-right">{info[key]}</span>
                  </div>
                ))}
                <div className="flex justify-between items-center pt-2">
                  <span className="text-sm text-[#D91E26] font-semibold">Şantiye Destek Hattı</span>
                  <span className="text-sm font-bold text-[#D91E26]">7/24</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Map */}
        {info.mapEmbed && (
          <div className="mt-12 sm:mt-16">
            <div className="rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl border border-gray-200">
              <iframe
                src={info.mapEmbed}
                title="TRAKYA İSKELE METAL Konum Haritası"
                width="100%"
                height="420"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-[300px] sm:h-[380px] lg:h-[420px]"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default Contact;
