'use client';

import { useEffect, useState, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { API_BASE } from '@/lib/api';

const WA_ICON = (
  <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

interface Settings {
  phone: string;
  message: string;
  businessName: string;
  welcomeMessages: string[];
}

const DEFAULT_SETTINGS: Settings = {
  phone: '',
  message: 'Merhaba! İskele kiralama hakkında bilgi almak istiyorum.\nAd: {name}\nTelefon: {phone}\nTarih: {date} {time}\nMesaj: {note}',
  businessName: 'TRAKYA İSKELE METAL',
  welcomeMessages: ['Merhaba! İskele kiralama ve proje teklifi için bilgilerinizi bırakın, hemen dönüş yapalım.'],
};

export default function WhatsAppButton() {
  const pathname = usePathname();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', date: '', time: '', note: '' });
  const [sending, setSending] = useState(false);
  const widgetRef = useRef<HTMLDivElement>(null);

  const normalizeWaPhone = (raw: string) => {
    const digits = (raw || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.length === 11 && digits.startsWith('0')) return `90${digits.slice(1)}`;
    if (digits.length === 10 && digits.startsWith('5')) return `90${digits}`;
    return digits;
  };

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/site-settings`).then((r) => r.json()).catch(() => []),
      fetch(`${API_BASE}/contact-info`).then((r) => r.json()).catch(() => []),
    ])
      .then(([list, contactList]: [{ key: string; value: string }[], { key: string; value: string }[]]) => {
        const get = (k: string) => (Array.isArray(list) ? list.find((s) => s.key === k)?.value ?? '' : '');
        const getContact = (k: string) => (Array.isArray(contactList) ? contactList.find((s) => s.key === k)?.value ?? '' : '');
        const phone =
          normalizeWaPhone(get('wp_phone') || getContact('whatsapp') || getContact('phone')) || DEFAULT_SETTINGS.phone;
        const message = get('wp_message') || DEFAULT_SETTINGS.message;
        const businessName = get('business_name') || DEFAULT_SETTINGS.businessName;
        const rawWelcome = get('wp_welcome_messages');
        const welcomeMessages = rawWelcome
          ? rawWelcome.split('\n').map(s => s.trim()).filter(Boolean)
          : DEFAULT_SETTINGS.welcomeMessages;
        setSettings({ phone, message, businessName, welcomeMessages });
      })
      .catch(() => { /* env fallback zaten var */ });
  }, []);

  // Dışarı tıklayınca kapat
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (widgetRef.current && !widgetRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Panel sayfalarında gösterme
  if (pathname?.startsWith('/panel')) return null;

  const buildLink = () => {
    const msg = settings.message
      .replace('{name}', form.name || '(belirtilmedi)')
      .replace('{phone}', form.phone || '(belirtilmedi)')
      .replace('{date}', form.date || 'Belirtilmedi')
      .replace('{time}', form.time || 'Belirtilmedi')
      .replace('{note}', form.note || '')
      .replace(/{service}/g, '')
      .replace(/{petName}/g, '')
      .replace(/{petType}/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
    return `https://wa.me/${settings.phone}?text=${encodeURIComponent(msg)}`;
  };

  const handleSend = async () => {
    if (!form.name.trim() || !form.phone.trim()) return;
    setSending(true);
    try {
      await fetch(`${API_BASE}/appointments/book`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.name, phone: form.phone, date: form.date, time: form.time, note: form.note, source: 'web' }),
      });
    } catch { /* DB kaydı başarısız olsa da WP'ye gönder */ }
    setSending(false);
    setSent(true);
    if (settings.phone) {
      window.open(buildLink(), '_blank');
    }
  };

  return (
    <div ref={widgetRef} className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-3 max-w-[calc(100vw-2rem)]">

      {/* ─── Chat Widget Penceresi ─── */}
      {open && (
        <div className="w-[calc(100vw-2rem)] max-w-sm sm:w-80 bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100 animate-in slide-in-from-bottom-4 fade-in duration-200">
          {/* Header */}
          <div className="bg-[#25D366] px-4 py-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
              {WA_ICON}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-white text-sm leading-none">{settings.businessName}</p>
              <p className="text-white/80 text-xs mt-0.5">Genellikle hemen yanıt verir</p>
            </div>
            <button
              onClick={() => { setOpen(false); setSent(false); setForm({ name: '', phone: '', date: '', time: '', note: '' }); }}
              className="text-white/70 hover:text-white transition-colors flex-shrink-0"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Chat alanı */}
          <div className="bg-[#ECE5DD] px-4 py-5">
            {/* İşletme karşılama mesajları */}
            <div className="flex gap-2 mb-4">
              <div className="w-7 h-7 rounded-full bg-[#25D366] flex items-center justify-center flex-shrink-0 mt-1">
                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
              </div>
              <div className="flex flex-col gap-1.5 max-w-[220px]">
                {settings.welcomeMessages.map((msg, i) => (
                  <div key={i} className="bg-white rounded-2xl rounded-tl-none px-3 py-2.5 shadow-sm">
                    {i === 0 && <p className="text-xs font-semibold text-[#25D366] mb-0.5">{settings.businessName}</p>}
                    <p className="text-sm text-gray-700 leading-snug">{msg}</p>
                    {i === settings.welcomeMessages.length - 1 && (
                      <p className="text-right text-[10px] text-gray-400 mt-1">şimdi</p>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {sent ? (
              /* Gönderildi durumu */
              <div className="bg-white rounded-2xl rounded-tr-none px-3 py-3 shadow-sm ml-auto max-w-[220px] text-right">
                <p className="text-sm text-gray-700 leading-snug">Mesajınız gönderildi! WhatsApp açılıyor... ✅</p>
                <button
                  onClick={() => { setSent(false); setForm({ name: '', phone: '', date: '', time: '', note: '' }); }}
                  className="mt-2 text-xs text-[#25D366] hover:underline"
                >
                  Yeni mesaj
                </button>
              </div>
            ) : (
              /* Form */
                <div className="bg-white rounded-2xl shadow-sm px-4 py-4 space-y-2.5">
                <p className="text-xs text-gray-500 font-medium">Bilgilerinizi girin:</p>
                <input
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Adınız Soyadınız *"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-[#25D366] outline-none"
                />
                <input
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="Telefon Numaranız *"
                  type="tel"
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-[#25D366] outline-none"
                />
                <div className="flex gap-2">
                  <div className="flex-1">
                    <p className="text-[10px] text-gray-400 mb-1">Tarih</p>
                    <input
                      type="date"
                      value={form.date}
                      onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                      className="w-full border border-gray-200 rounded-xl px-2.5 py-2 text-xs focus:ring-2 focus:ring-[#25D366] outline-none"
                    />
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] text-gray-400 mb-1">Saat</p>
                    <input
                      type="time"
                      value={form.time}
                      onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
                      className="w-full border border-gray-200 rounded-xl px-2.5 py-2 text-xs focus:ring-2 focus:ring-[#25D366] outline-none"
                    />
                  </div>
                </div>
                <textarea
                  value={form.note}
                  onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
                  placeholder="Mesajınız (isteğe bağlı)"
                  rows={2}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-[#25D366] outline-none resize-none"
                />
                <button
                  onClick={handleSend}
                  disabled={sending || !form.name.trim() || !form.phone.trim()}
                  className="w-full bg-[#25D366] text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-[#1ebe5d] disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
                >
                  {sending ? (
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                  )}
                  {settings.phone ? "WhatsApp'ta Gönder" : 'Mesaj Gönder'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── Floating Buton ─── */}
      <button
        onClick={() => { setOpen((v) => !v); setSent(false); }}
        className={`w-14 h-14 bg-[#25D366] rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-300 relative ${open ? 'scale-90' : 'hover:scale-110'}`}
        aria-label="WhatsApp ile iletişim"
      >
        {/* Ping animasyonu */}
        {!open && (
          <span className="absolute inset-0 rounded-full bg-[#25D366] animate-ping opacity-30" />
        )}
        {open ? (
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        ) : WA_ICON}
      </button>
    </div>
  );
}
