'use client';

import { useState, useEffect } from 'react';
import { API_BASE } from '@/lib/api';

const BOOK_API = `${API_BASE}/appointments/book`;
const SETTINGS_API = `${API_BASE}/site-settings`;

const SERVICES = [
  'Veteriner Muayenesi', 'Aşılama', 'Tıraş & Bakım', 'Pet Otel',
  'Diş Temizliği', 'Kan Tahlili', 'Röntgen', 'Diğer',
];

const PET_TYPES = ['Köpek', 'Kedi', 'Kuş', 'Balık', 'Tavşan', 'Hamster', 'Diğer'];

const EMPTY = {
  name: '', phone: '', email: '', petName: '', petType: '',
  service: '', note: '', date: '', time: '',
};

export default function RandevuPage() {
  const [form, setForm] = useState({ ...EMPTY });
  const [step, setStep] = useState<'form' | 'success'>('form');
  const [loading, setLoading] = useState(false);
  const [wpPhone, setWpPhone] = useState('');
  const [wpMessage, setWpMessage] = useState('');

  useEffect(() => {
    fetch(SETTINGS_API)
      .then((r) => r.json())
      .then((settings: { key: string; value: string }[]) => {
        const p = settings.find((s) => s.key === 'wp_phone')?.value ?? '';
        const m = settings.find((s) => s.key === 'wp_message')?.value ?? '';
        setWpPhone(p.replace(/\D/g, ''));
        setWpMessage(m);
      })
      .catch(() => {});
  }, []);

  const set = (k: keyof typeof EMPTY, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const buildWpLink = () => {
    const msg = wpMessage
      .replace('{name}', form.name)
      .replace('{phone}', form.phone)
      .replace('{date}', form.date || 'Belirtilmedi')
      .replace('{time}', form.time || 'Belirtilmedi')
      .replace('{service}', form.service || 'Belirtilmedi')
      .replace('{petName}', form.petName || '')
      .replace('{petType}', form.petType || '');
    return `https://wa.me/${wpPhone}?text=${encodeURIComponent(msg)}`;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    setLoading(true);
    try {
      await fetch(BOOK_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      setStep('success');
      // WP varsa otomatik aç
      if (wpPhone && wpMessage) {
        setTimeout(() => window.open(buildWpLink(), '_blank'), 600);
      }
    } catch {
      alert('Bir hata oluştu, lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  if (step === 'success') {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl shadow-xl p-10 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Randevunuz Alındı!</h2>
          <p className="text-gray-500 mb-6">En kısa sürede sizinle iletişime geçeceğiz.</p>
          {wpPhone && wpMessage && (
            <a
              href={buildWpLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-[#25D366] text-white px-6 py-3 rounded-xl font-medium hover:bg-[#1ebe5d] transition-colors mb-4"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              WhatsApp ile Onayla
            </a>
          )}
          <br />
          <button onClick={() => { setForm({ ...EMPTY }); setStep('form'); }} className="text-sm text-gray-400 hover:text-gray-600 underline">
            Yeni randevu al
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-10 lg:py-12">
      <div className="text-center mb-8 sm:mb-10">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Online Randevu</h1>
        <p className="text-sm sm:text-base text-gray-500">Formu doldurun, ekibimiz en kısa sürede sizi arasın.</p>
      </div>

      <form onSubmit={submit} className="bg-white rounded-2xl sm:rounded-3xl shadow-lg p-5 sm:p-8 space-y-4 sm:space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Ad Soyad <span className="text-red-400">*</span></label>
            <input required value={form.name} onChange={(e) => set('name', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 sm:py-3 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none" placeholder="Ahmet Yılmaz" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Telefon <span className="text-red-400">*</span></label>
            <input required type="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 sm:py-3 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none" placeholder="0555 000 00 00" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">E-posta</label>
            <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 sm:py-3 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none" placeholder="ornek@mail.com" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Pet Adı</label>
            <input value={form.petName} onChange={(e) => set('petName', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 sm:py-3 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none" placeholder="Boncuk" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Pet Türü</label>
            <select value={form.petType} onChange={(e) => set('petType', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 sm:py-3 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none">
              <option value="">Seçin</option>
              {PET_TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Hizmet</label>
            <select value={form.service} onChange={(e) => set('service', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 sm:py-3 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none">
              <option value="">Seçin</option>
              {SERVICES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Tercih Ettiğiniz Tarih</label>
            <input type="date" value={form.date} onChange={(e) => set('date', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 sm:py-3 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Tercih Ettiğiniz Saat</label>
            <input type="time" value={form.time} onChange={(e) => set('time', e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 sm:py-3 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Notunuz</label>
            <textarea value={form.note} onChange={(e) => set('note', e.target.value)} rows={3}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 sm:py-3 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none resize-none"
              placeholder="Eklemek istediğiniz bilgiler..." />
          </div>
        </div>

        <button type="submit" disabled={loading}
          className="w-full bg-[var(--primary)] text-white py-3 sm:py-4 rounded-xl font-semibold text-sm sm:text-base hover:bg-[var(--primary-dark)] disabled:opacity-50 transition-colors flex items-center justify-center gap-2">
          {loading ? (
            <><svg className="animate-spin w-5 h-5" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Gönderiliyor...</>
          ) : 'Randevu Al'}
        </button>

        {wpPhone && (
          <p className="text-center text-sm text-gray-400">
            Acil durumlar için{' '}
            <a href={`https://wa.me/${wpPhone}`} target="_blank" rel="noopener noreferrer" className="text-[#25D366] font-medium hover:underline">
              WhatsApp&apos;tan yazabilirsiniz
            </a>
          </p>
        )}
      </form>
    </div>
  );
}
