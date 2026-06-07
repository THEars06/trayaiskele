'use client';

import { useState, useEffect } from 'react';
import { API_BASE } from '@/lib/api';

interface ContactInfoItem { key: string; value: string; }

const FALLBACK: Record<string, string> = {
  phone: '+90 500 123 45 67',
  phone2: '+90 212 987 65 43',
  email: 'info@pettown.com',
  email2: 'randevu@pettown.com',
  address: 'Örnek Mahallesi, Veteriner Sokak No: 42\nKadıköy, İstanbul 34710',
  mondayHours: '10:00 - 23:00',
  tuesdayHours: '10:00 - 23:00',
  wednesdayHours: '10:00 - 23:00',
  thursdayHours: '10:00 - 23:00',
  fridayHours: '10:00 - 23:00',
  saturdayHours: '22:00 - 22:00',
  sundayHours: 'Kapalı',
  mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3011.1686276281894!2d29.029675076538268!3d40.99044597134986!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14cab9be1a122d89%3A0x604a0e21b1c27dc!2zS2FkxLFrw7Z5LCDEsHN0YW5idWw!5e0!3m2!1str!2str!4v1704198012345!5m2!1str!2str',
};

const EMPTY_FORM = { name: '', phone: '', email: '', subject: 'Randevu Talebi', message: '' };

const Contact = () => {
  const [info, setInfo] = useState<Record<string, string>>(FALLBACK);
  const [wpSettings, setWpSettings] = useState<{ phone: string; message: string } | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [formState, setFormState] = useState<'idle' | 'sending' | 'done'>('idle');

  useEffect(() => {
    fetch(`${API_BASE}/contact-info`)
      .then(r => r.json())
      .then((data: ContactInfoItem[]) => {
        if (Array.isArray(data) && data.length > 0) {
          const map: Record<string, string> = { ...FALLBACK };
          data.forEach(item => { map[item.key] = item.value; });
          setInfo(map);
        }
      })
      .catch(() => {});

    // WP ayarlarını + harita embed URL'sini site-settings'ten oku
    fetch(`${API_BASE}/site-settings`)
      .then(r => r.json())
      .then((list: ContactInfoItem[]) => {
        const get = (k: string) => list.find((s) => s.key === k)?.value ?? '';
        const phone = get('wp_phone').replace(/\D/g, '');
        const message = get('wp_message') || 'Merhaba! Adım: {name}, Telefon: {phone}, Konu: {service}\nMesaj: {note}';
        const mapEmbed = get('map_embed');
        if (phone) setWpSettings({ phone, message });
        if (mapEmbed) setInfo((prev) => ({ ...prev, mapEmbed }));
      })
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    setFormState('sending');
    try {
      // Randevu olarak kaydet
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
    } catch { /* hata olsa da WP'ye gönder */ }

    setFormState('done');

    // WP linki oluştur + aç
    if (wpSettings) {
      const msg = wpSettings.message
        .replace('{name}', form.name)
        .replace('{phone}', form.phone)
        .replace('{service}', form.subject)
        .replace('{note}', form.message || '')
        .replace(/{date}/g, '').replace(/{time}/g, '').replace(/{petName}/g, '').replace(/{petType}/g, '')
        .replace(/\s{2,}/g, ' ').trim();
      window.open(`https://wa.me/${wpSettings.phone}?text=${encodeURIComponent(msg)}`, '_blank');
    }
  };

  const set = (k: keyof typeof EMPTY_FORM, v: string) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <section id="contact" className="py-12 sm:py-16 lg:py-20 bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12 lg:mb-16">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 sm:mb-6 leading-tight">
            Bize{' '}
            <span className="relative">
              <span className="relative z-10 text-[#35B5AA]">Ulaşın</span>
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 12" fill="none">
                <path d="M2 10C50 4 150 4 198 10" stroke="#35B5AA" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.3"/>
              </svg>
            </span>
          </h2>
          <p className="text-base sm:text-lg text-gray-600">
            Sorularınız için bize ulaşabilir veya randevu alabilirsiniz
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 sm:gap-10 lg:gap-12 items-start">
          {/* Contact Form */}
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-xl p-5 sm:p-8 lg:p-12 border border-gray-100">
            <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-2">Mesaj Gönderin</h3>
            {wpSettings && (
              <p className="text-sm text-gray-500 mb-6 flex items-center gap-1.5">
                <svg className="w-4 h-4 text-[#25D366]" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                Gönder butonuna basınca WhatsApp otomatik açılır
              </p>
            )}

            {formState === 'done' ? (
              <div className="text-center py-10">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h4 className="text-xl font-bold text-gray-900 mb-2">Mesajınız İletildi!</h4>
                <p className="text-gray-500 mb-6">WhatsApp üzerinden de ulaşabilirsiniz.</p>
                <button onClick={() => { setForm({ ...EMPTY_FORM }); setFormState('idle'); }}
                  className="text-sm text-[#35B5AA] hover:underline">Yeni mesaj gönder</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
                <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Adınız <span className="text-red-400">*</span></label>
                    <input required value={form.name} onChange={(e) => set('name', e.target.value)}
                      type="text" placeholder="Adınızı girin"
                      className="w-full px-4 sm:px-5 py-3 sm:py-4 bg-gray-50 border border-gray-200 rounded-xl sm:rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent transition-all text-sm sm:text-base" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Telefonunuz <span className="text-red-400">*</span></label>
                    <input required value={form.phone} onChange={(e) => set('phone', e.target.value)}
                      type="tel" placeholder="+90 5XX XXX XX XX"
                      className="w-full px-4 sm:px-5 py-3 sm:py-4 bg-gray-50 border border-gray-200 rounded-xl sm:rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent transition-all text-sm sm:text-base" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">E-posta</label>
                  <input value={form.email} onChange={(e) => set('email', e.target.value)}
                    type="email" placeholder="ornek@email.com"
                    className="w-full px-4 sm:px-5 py-3 sm:py-4 bg-gray-50 border border-gray-200 rounded-xl sm:rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent transition-all text-sm sm:text-base" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Konu</label>
                  <select value={form.subject} onChange={(e) => set('subject', e.target.value)}
                    className="w-full px-4 sm:px-5 py-3 sm:py-4 bg-gray-50 border border-gray-200 rounded-xl sm:rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent transition-all text-sm sm:text-base">
                    <option>Randevu Talebi</option>
                    <option>Genel Bilgi</option>
                    <option>Acil Durum</option>
                    <option>Şikayet / Öneri</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Mesajınız</label>
                  <textarea value={form.message} onChange={(e) => set('message', e.target.value)}
                    rows={5} placeholder="Mesajınızı buraya yazın..."
                    className="w-full px-4 sm:px-5 py-3 sm:py-4 bg-gray-50 border border-gray-200 rounded-xl sm:rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent transition-all resize-none text-sm sm:text-base" />
                </div>

                <button type="submit" disabled={formState === 'sending'}
                  className="inline-flex items-center gap-3 bg-[#35B5AA] text-white px-6 sm:px-8 py-3 sm:py-4 rounded-full font-semibold shadow-lg shadow-[#35B5AA]/25 transition-all duration-300 hover:shadow-xl w-full justify-center disabled:opacity-60 text-sm sm:text-base">
                  {formState === 'sending' ? (
                    <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                  ) : wpSettings ? (
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                  )}
                  {formState === 'sending' ? 'Gönderiliyor...' : wpSettings ? 'WhatsApp ile Gönder' : 'Mesaj Gönder'}
                </button>
              </form>
            )}
          </div>

          {/* Contact Info */}
          <div className="space-y-6 sm:space-y-8">
            {/* Info Cards */}
            <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
              <div className="bg-gradient-to-br from-[#35B5AA] to-[#2a9a90] rounded-2xl sm:rounded-3xl p-5 sm:p-6 text-white">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/20 rounded-xl sm:rounded-2xl flex items-center justify-center mb-3 sm:mb-4">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <h4 className="font-semibold text-base sm:text-lg mb-1 sm:mb-2">Telefon</h4>
                <p className="text-sm sm:text-base text-white/80 break-words">{info.phone}</p>
                {info.phone2 && <p className="text-sm sm:text-base text-white/80 break-words">{info.phone2}</p>}
              </div>

              <div className="bg-gradient-to-br from-[#FF7B54] to-[#e66a45] rounded-2xl sm:rounded-3xl p-5 sm:p-6 text-white">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white/20 rounded-xl sm:rounded-2xl flex items-center justify-center mb-3 sm:mb-4">
                  <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <h4 className="font-semibold text-base sm:text-lg mb-1 sm:mb-2">E-posta</h4>
                <p className="text-sm sm:text-base text-white/80 break-all">{info.email}</p>
                {info.email2 && <p className="text-sm sm:text-base text-white/80 break-all">{info.email2}</p>}
              </div>
            </div>

            {/* Address Card */}
            <div className="bg-gray-50 rounded-2xl sm:rounded-3xl p-5 sm:p-6 lg:p-8 border border-gray-100">
              <div className="flex items-start gap-3 sm:gap-4">
                <div className="w-12 h-12 sm:w-14 sm:h-14 bg-[#35B5AA]/10 rounded-xl sm:rounded-2xl flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 sm:w-7 sm:h-7 text-[#35B5AA]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="font-semibold text-gray-800 text-base sm:text-lg mb-1 sm:mb-2">Adres</h4>
                  <p className="text-sm sm:text-base text-gray-600 leading-relaxed whitespace-pre-line break-words">{info.address}</p>
                </div>
              </div>
            </div>

            {/* Working Hours */}
            <div className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-5 sm:p-6 lg:p-8 border border-gray-100">
              <h4 className="font-bold text-gray-800 text-base sm:text-lg mb-4 sm:mb-6 flex items-center gap-3">
                <span className="w-9 h-9 sm:w-10 sm:h-10 bg-[#FFD56B]/20 rounded-xl flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4 sm:w-5 sm:h-5 text-[#FFD56B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </span>
                Çalışma Saatleri
              </h4>
              <div className="space-y-2 sm:space-y-3">
                {[['Pazartesi', 'mondayHours'], ['Salı','tuesdayHours'], ['Çarşamba','wednesdayHours'], ['Perşembe','thursdayHours'], ['Cuma','fridayHours'], ['Cumartesi','saturdayHours'], ['Pazar','sundayHours']].map(([label, key]) => (
                  <div key={key} className="flex justify-between items-center gap-3 py-1.5 sm:py-2 border-b border-gray-100 last:border-b-0">
                    <span className="text-sm sm:text-base text-gray-600">{label}</span>
                    <span className="text-sm sm:text-base font-semibold text-gray-800 text-right">{(info as any)[key]}</span>
                  </div>
                ))}
                <div className="flex justify-between items-center py-1.5 sm:py-2">
                  <span className="text-sm sm:text-base text-[#35B5AA] font-medium">Acil Servis</span>
                  <span className="text-sm sm:text-base font-semibold text-[#35B5AA]">7/24</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Map Section */}
        <div className="mt-10 sm:mt-12 lg:mt-16">
          <div className="rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl border border-gray-200">
            <iframe
              src={info.mapEmbed}
              width="100%"
              height="450"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-[300px] sm:h-[400px] lg:h-[450px]"
            ></iframe>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
