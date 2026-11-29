'use client';

import { useState, useEffect, useMemo } from 'react';
import { API_BASE } from '@/lib/api';

interface CalcResults {
  pano: number;
  yatay: number;
  capraz: number;
  kalas: number;
  merdiven: number;
  ayarMili: number;
  yanKorkuluk: number;
  baslangicAyagi: number;
  duvarBaglanti: number;
}

const ZERO_RESULTS: CalcResults = {
  pano: 0,
  yatay: 0,
  capraz: 0,
  kalas: 0,
  merdiven: 0,
  ayarMili: 0,
  yanKorkuluk: 0,
  baslangicAyagi: 0,
  duvarBaglanti: 0,
};

const RESULT_FIELDS: Array<{ key: keyof CalcResults; label: string }> = [
  { key: 'pano', label: 'Pano' },
  { key: 'yatay', label: 'Yatay' },
  { key: 'capraz', label: 'Çapraz' },
  { key: 'kalas', label: 'Kalas' },
  { key: 'merdiven', label: 'Merdiven' },
  { key: 'ayarMili', label: 'Ayar Mili' },
  { key: 'yanKorkuluk', label: 'Yan Korkuluk' },
  { key: 'baslangicAyagi', label: 'Başlangıç Ayağı' },
  { key: 'duvarBaglanti', label: 'Duvar Bağlantı Elemanı' },
];

const normalizeWaPhone = (raw: string) => {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 11 && digits.startsWith('0')) return `90${digits.slice(1)}`;
  if (digits.length === 10 && digits.startsWith('5')) return `90${digits}`;
  return digits;
};

const Calculator = () => {
  const [cepheGenisligi, setCepheGenisligi] = useState<string>('');
  const [cepheYuksekligi, setCepheYuksekligi] = useState<string>('');
  const [cepheSayisi, setCepheSayisi] = useState<string>('1');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle');
  const [wpPhone, setWpPhone] = useState('');

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/site-settings`).then((r) => r.json()).catch(() => []),
      fetch(`${API_BASE}/contact-info`).then((r) => r.json()).catch(() => []),
    ])
      .then(([settingsList, contactList]) => {
        const getSetting = (k: string) =>
          Array.isArray(settingsList) ? settingsList.find((s: { key: string; value: string }) => s.key === k)?.value ?? '' : '';
        const getContact = (k: string) =>
          Array.isArray(contactList) ? contactList.find((s: { key: string; value: string }) => s.key === k)?.value ?? '' : '';

        const resolved = normalizeWaPhone(
          getSetting('wp_phone') || getContact('whatsapp') || getContact('phone'),
        );
        if (resolved) setWpPhone(resolved);
      })
      .catch(() => {});
  }, []);

  const results = useMemo<CalcResults>(() => {
    const g = parseFloat(cepheGenisligi || '0');
    const y = parseFloat(cepheYuksekligi || '0');
    const s = parseInt(cepheSayisi || '0', 10);

    if (!g || !y || !s || g <= 0 || y <= 0 || s <= 0) {
      return ZERO_RESULTS;
    }

    const kat = Math.ceil(y / 2);
    const aks = Math.ceil(g / 2.5);

    const pano = Math.ceil((aks + 1) * kat * s);
    const yatay = Math.ceil(aks * 2 * kat * s);
    const capraz = Math.ceil(Math.ceil(aks / 3) * kat * s);
    const merdiven = Math.max(0, Math.ceil((kat - 1) * s));
    const kalas = Math.max(0, Math.ceil((aks * 2 * (kat - 1) - merdiven * 2) * s));
    const yanKorkuluk = Math.max(0, Math.ceil((kat - 1) * 2 * s));
    const ayarMili = Math.ceil((aks + 1) * 2 * s);
    const baslangicAyagi = Math.ceil(Math.ceil(aks / 3) * s);
    const duvarBaglanti = Math.ceil(pano / 3);

    return {
      pano,
      yatay,
      capraz,
      kalas,
      merdiven,
      ayarMili,
      yanKorkuluk,
      baslangicAyagi,
      duvarBaglanti,
    };
  }, [cepheGenisligi, cepheYuksekligi, cepheSayisi]);

  const totalArea = useMemo(() => {
    const g = parseFloat(cepheGenisligi || '0');
    const y = parseFloat(cepheYuksekligi || '0');
    const s = parseInt(cepheSayisi || '0', 10);
    if (!g || !y || !s || g <= 0 || y <= 0 || s <= 0) return 0;
    return Math.round(g * y * s * 100) / 100;
  }, [cepheGenisligi, cepheYuksekligi, cepheSayisi]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setStatus('sending');

    const summaryLines = [
      `Cephe Genişliği: ${cepheGenisligi || 0} m`,
      `Cephe Yüksekliği: ${cepheYuksekligi || 0} m`,
      `Cephe Sayısı: ${cepheSayisi || 0} adet`,
      `Toplam Alan: ${totalArea} m²`,
      '--- Hesaplanan Malzemeler ---',
      ...RESULT_FIELDS.map((f) => `${f.label}: ${results[f.key]} adet`),
      message.trim() ? `Not: ${message.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    if (wpPhone) {
      const wpText = `Merhaba TRAKYA İSKELE METAL, iskele metraj hesaplamam için fiyat teklifi almak istiyorum.\n\nAd Soyad: ${name}\nTelefon: ${phone}\n\n${summaryLines}`;
      window.open(`https://wa.me/${wpPhone}?text=${encodeURIComponent(wpText)}`, '_blank');
    }

    try {
      await fetch(`${API_BASE}/appointments/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          service: 'H Tipi İskele Metraj Teklifi',
          note: summaryLines,
          source: 'web',
        }),
      });
    } catch {
      /* devam et */
    }

    setStatus('done');
  };

  return (
    <section id="hesaplama" className="section scroll-mt-24 bg-[#111317] text-white relative overflow-hidden">
      <div className="absolute -top-32 right-0 w-96 h-96 bg-[#D91E26]/12 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 -left-24 w-80 h-80 bg-[#D91E26]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-14">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#D91E26]/15 border border-[#D91E26]/30 text-[#ff6b72] font-semibold rounded-full text-xs sm:text-sm tracking-wider uppercase mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D91E26]" />
            İSKELE HESAPLAMA
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4 leading-tight">
            H Tipi İnşaat İskelesi <span className="text-[#D91E26]">Metraj Hesaplama</span>
          </h2>
          <p className="text-sm sm:text-base lg:text-lg text-gray-300">
            Cephe yüksekliği, genişliği ve sayısını girerek ihtiyacınız olan iskele elemanlarını anında hesaplayabilir ve doğrudan fiyat teklifi alabilirsiniz.
          </p>
        </div>

        {/* Calculator Card */}
        <div className="max-w-5xl mx-auto bg-[#181B22] border border-white/10 rounded-2xl sm:rounded-3xl p-5 sm:p-8 lg:p-10 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Step 1: Inputs */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md bg-[#D91E26] text-white text-xs font-bold flex items-center justify-center">
                    1
                  </span>
                  Cephe Ölçülerinizi Girin
                </h3>
                {totalArea > 0 && (
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#D91E26]/15 border border-[#D91E26]/30 text-xs sm:text-sm font-semibold text-[#ff6b72]">
                    Toplam Cephe Alanı: <strong className="text-white">{totalArea} m²</strong>
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="calc-genislik" className="block text-sm font-medium text-gray-300 mb-1.5">
                    Cephe Genişliğiniz <span className="text-[#D91E26]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="calc-genislik"
                      type="number"
                      step="any"
                      min="0"
                      required
                      value={cepheGenisligi}
                      onChange={(e) => setCepheGenisligi(e.target.value)}
                      placeholder="Metre Giriniz"
                      className="w-full px-4 py-3 pr-12 bg-[#111317] border border-white/15 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#D91E26] focus:border-transparent transition-all"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-400">
                      m
                    </span>
                  </div>
                </div>

                <div>
                  <label htmlFor="calc-yukseklik" className="block text-sm font-medium text-gray-300 mb-1.5">
                    Cephe Yüksekliğiniz <span className="text-[#D91E26]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="calc-yukseklik"
                      type="number"
                      step="any"
                      min="0"
                      required
                      value={cepheYuksekligi}
                      onChange={(e) => setCepheYuksekligi(e.target.value)}
                      placeholder="Metre Giriniz"
                      className="w-full px-4 py-3 pr-12 bg-[#111317] border border-white/15 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#D91E26] focus:border-transparent transition-all"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-400">
                      m
                    </span>
                  </div>
                </div>

                <div>
                  <label htmlFor="calc-sayi" className="block text-sm font-medium text-gray-300 mb-1.5">
                    Cephe Sayısı <span className="text-[#D91E26]">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="calc-sayi"
                      type="number"
                      min="1"
                      step="1"
                      required
                      value={cepheSayisi}
                      onChange={(e) => setCepheSayisi(e.target.value)}
                      placeholder="Adet"
                      className="w-full px-4 py-3 pr-14 bg-[#111317] border border-white/15 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#D91E26] focus:border-transparent transition-all"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-gray-400">
                      Adet
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2: Calculated Material List (9 items — Topukluk & Yan Topukluk hariç) */}
            <div className="pt-6 border-t border-white/10">
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2 mb-4">
                <span className="w-6 h-6 rounded-md bg-[#D91E26] text-white text-xs font-bold flex items-center justify-center">
                  2
                </span>
                Hesaplanan İskele Malzeme Listesi
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                {RESULT_FIELDS.map((field) => {
                  const val = results[field.key];
                  return (
                    <div
                      key={field.key}
                      className="bg-[#111317] border border-white/10 rounded-xl px-4 py-3.5 flex flex-col justify-between"
                    >
                      <span className="text-xs sm:text-sm text-gray-400 font-medium mb-1">
                        {field.label}
                      </span>
                      <div className="flex items-baseline justify-between">
                        <span
                          className={`text-xl sm:text-2xl font-extrabold ${
                            val > 0 ? 'text-white' : 'text-gray-600'
                          }`}
                        >
                          {val}
                        </span>
                        <span className="text-xs text-gray-500 font-medium">Adet</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Quote Request */}
            <div className="pt-6 border-t border-white/10">
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2 mb-4">
                <span className="w-6 h-6 rounded-md bg-[#D91E26] text-white text-xs font-bold flex items-center justify-center">
                  3
                </span>
                Bu Metraj İçin Fiyat Teklifi Alın
              </h3>

              {status === 'done' ? (
                <div className="bg-green-500/10 border border-green-500/30 rounded-2xl p-6 text-center">
                  <p className="text-lg font-bold text-white mb-1">Teklif Talebiniz Alındı!</p>
                  <p className="text-sm text-gray-300 mb-4">
                    Hesapladığınız malzeme listesi ekibimize iletildi, en kısa sürede dönüş yapacağız.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setStatus('idle');
                      setName('');
                      setPhone('');
                      setMessage('');
                    }}
                    className="text-sm font-semibold text-[#ff6b72] hover:underline"
                  >
                    Yeni hesaplama / teklif gönder
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="calc-name" className="block text-sm font-medium text-gray-300 mb-1.5">
                        Ad Soyad <span className="text-[#D91E26]">*</span>
                      </label>
                      <input
                        id="calc-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Adınız soyadınız"
                        className="w-full px-4 py-3 bg-[#111317] border border-white/15 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#D91E26] focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label htmlFor="calc-phone" className="block text-sm font-medium text-gray-300 mb-1.5">
                        Telefon <span className="text-[#D91E26]">*</span>
                      </label>
                      <input
                        id="calc-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Telefon numarası"
                        className="w-full px-4 py-3 bg-[#111317] border border-white/15 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#D91E26] focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="calc-message" className="block text-sm font-medium text-gray-300 mb-1.5">
                      Mesajınız
                    </label>
                    <textarea
                      id="calc-message"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Şantiye konumu, kiralama süresi veya ek notunuz..."
                      className="w-full px-4 py-3 bg-[#111317] border border-white/15 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#D91E26] focus:border-transparent resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className="w-full inline-flex items-center justify-center gap-2.5 bg-[#D91E26] hover:bg-[#B2151C] text-white font-semibold py-3.5 px-6 rounded-xl shadow-lg shadow-[#D91E26]/25 transition-all duration-300 disabled:opacity-60 text-sm sm:text-base"
                  >
                    <span>{status === 'sending' ? 'Gönderiliyor...' : 'Fiyat Teklifi Alın'}</span>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Calculator;
