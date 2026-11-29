'use client';

import { useEffect, useMemo, useState } from 'react';
import { API_BASE } from '@/lib/api';

type ContactKeys =
  | 'phone' | 'phone2' | 'email' | 'email2'
  | 'address'
  | 'mondayHours' | 'tuesdayHours' | 'wednesdayHours' | 'thursdayHours' | 'fridayHours'
  | 'saturdayHours' | 'sundayHours'
  | 'whatsapp' | 'instagram' | 'facebook' | 'twitter'
  | 'mapEmbed';

type FooterShowKey = `footer.show.${ContactKeys}`;
type ExtraContactKeys = 'workingHours' | 'weekendHours' | 'footer.showContact' | 'footer.brandText' | FooterShowKey;
interface ContactInfoItem { id: string; key: ContactKeys | ExtraContactKeys; value: string; }

const API = `${API_BASE}/contact-info`;
const SETTINGS_API = `${API_BASE}/site-settings`;

const FIELD_CONFIG: Array<{ key: ContactKeys; label: string; placeholder?: string; type?: string }> = [
  { key: 'phone', label: 'Telefon', placeholder: '+90 5xx xxx xx xx' },
  { key: 'phone2', label: 'Telefon 2', placeholder: '+90 5xx xxx xx xx' },
  { key: 'email', label: 'E-posta', placeholder: 'info@domain.com', type: 'email' },
  { key: 'email2', label: 'E-posta 2', placeholder: 'destek@domain.com', type: 'email' },
  { key: 'address', label: 'Adres', placeholder: 'Adres metni' },
  { key: 'mondayHours', label: 'Pazartesi', placeholder: '10:00 - 23:00' },
  { key: 'tuesdayHours', label: 'Salı', placeholder: '10:00 - 23:00' },
  { key: 'wednesdayHours', label: 'Çarşamba', placeholder: '10:00 - 23:00' },
  { key: 'thursdayHours', label: 'Perşembe', placeholder: '10:00 - 23:00' },
  { key: 'fridayHours', label: 'Cuma', placeholder: '10:00 - 23:00' },
  { key: 'saturdayHours', label: 'Cumartesi', placeholder: '22:00 - 22:00' },
  { key: 'sundayHours', label: 'Pazar', placeholder: 'Kapalı / Saat' },
  { key: 'whatsapp', label: 'WhatsApp No', placeholder: '+90 5xx xxx xx xx' },
  { key: 'instagram', label: 'Instagram', placeholder: 'https://instagram.com/...' },
  { key: 'facebook', label: 'Facebook', placeholder: 'https://facebook.com/...' },
  { key: 'twitter', label: 'Twitter', placeholder: 'https://x.com/...' },
  { key: 'mapEmbed', label: 'Harita Embed URL', placeholder: 'Google Maps embed linki' },
];

const FOOTER_KEYS: ContactKeys[] = ['phone', 'phone2', 'email', 'email2', 'address', 'whatsapp', 'instagram', 'facebook', 'twitter'];

const isContactKey = (key: ContactInfoItem['key']): key is ContactKeys =>
  FIELD_CONFIG.some(field => field.key === key);

const PREVIEW_FALLBACK: Record<ContactKeys, string> = {
  phone: '+90 500 000 00 00',
  phone2: '',
  email: 'info@trakyaiskelemetal.com',
  email2: '',
  address: 'Organize Sanayi Bölgesi, Trakya / Tekirdağ',
  mondayHours: '08:00 - 18:30',
  tuesdayHours: '08:00 - 18:30',
  wednesdayHours: '08:00 - 18:30',
  thursdayHours: '08:00 - 18:30',
  fridayHours: '08:00 - 18:30',
  saturdayHours: '08:30 - 15:00',
  sundayHours: 'Kapalı',
  mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d192698.60017805456!2d27.7176076!3d41.1591642!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14b4e095a93e2e3d%3A0x60c0f9c92a5d0!2zw4dvcmx1LCBUZWtpcmRhxJ8!5e0!3m2!1str!2str!4v1704198012345!5m2!1str!2str',
  whatsapp: '+90 500 000 00 00',
  instagram: '',
  facebook: '',
  twitter: '',
};

const initialFormState = FIELD_CONFIG.reduce<Record<ContactKeys, string>>((acc, field) => {
  acc[field.key] = '';
  return acc;
}, {} as Record<ContactKeys, string>);

const TIME_OPTIONS = Array.from({ length: 48 }, (_, i) => {
  const h = String(Math.floor(i / 2)).padStart(2, '0');
  const m = i % 2 === 0 ? '00' : '30';
  return `${h}:${m}`;
});

const PHONE_KEYS: ContactKeys[] = ['phone', 'phone2', 'whatsapp'];
const EMAIL_KEYS: ContactKeys[] = ['email', 'email2'];
const FOOTER_BRAND_FALLBACK = 'TRAKYA İSKELE METAL; TS EN 12810 / 12811 sertifikalı güvenlikli dış cephe, flanşlı ve kalıp altı iskele kiralama çözümleri sunar.';

type DayRange = { start: string; end: string; closed: boolean };
const DAYS: Array<{ key: ContactKeys; label: string }> = [
  { key: 'mondayHours', label: 'Pazartesi' },
  { key: 'tuesdayHours', label: 'Salı' },
  { key: 'wednesdayHours', label: 'Çarşamba' },
  { key: 'thursdayHours', label: 'Perşembe' },
  { key: 'fridayHours', label: 'Cuma' },
  { key: 'saturdayHours', label: 'Cumartesi' },
  { key: 'sundayHours', label: 'Pazar' },
];

export default function ContactManagePage() {
  const [form, setForm] = useState<Record<ContactKeys, string>>(initialFormState);
  const [ranges, setRanges] = useState<Record<ContactKeys, DayRange>>(() => {
    const base: Record<ContactKeys, DayRange> = {} as any;
    DAYS.forEach(d => { base[d.key] = { start: '09:00', end: '18:00', closed: false }; });
    return base;
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showFooterContact, setShowFooterContact] = useState(true);
  const [footerVisible, setFooterVisible] = useState<Record<ContactKeys, boolean>>(() => {
    const base: Record<ContactKeys, boolean> = {} as any;
    FOOTER_KEYS.forEach(key => { base[key] = true; });
    return base;
  });
  const [footerBrandText, setFooterBrandText] = useState(FOOTER_BRAND_FALLBACK);
  const [wpPhone, setWpPhone] = useState('');
  const [wpBusinessName, setWpBusinessName] = useState('TRAKYA İSKELE METAL');
  const [wpWelcome, setWpWelcome] = useState('Merhaba! İskele kiralama ve proje teklifi için bilgilerinizi bırakın, hemen dönüş yapalım.');
  const [wpMessage, setWpMessage] = useState('Merhaba! İskele kiralama hakkında bilgi almak istiyorum.\nAd: {name}\nTelefon: {phone}\nKonu: {service}\nMesaj: {note}');
  const [savingWp, setSavingWp] = useState(false);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const fetchItems = () => {
    fetch(API, { headers })
      .then(r => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const next = { ...initialFormState };
          const nextRanges: Record<ContactKeys, DayRange> = { ...ranges };
          const nextFooterVisible: Record<ContactKeys, boolean> = { ...footerVisible };
          data.forEach((item: ContactInfoItem) => {
            if (item.key === 'footer.showContact') {
              setShowFooterContact(item.value !== 'false');
              return;
            }
            if (item.key === 'footer.brandText') {
              setFooterBrandText(item.value || FOOTER_BRAND_FALLBACK);
              return;
            }
            if (typeof item.key === 'string' && item.key.startsWith('footer.show.')) {
              const suffix = item.key.replace('footer.show.', '') as ContactKeys;
              if (FOOTER_KEYS.includes(suffix)) {
                nextFooterVisible[suffix] = item.value !== 'false';
              }
              return;
            }
            if (isContactKey(item.key)) {
              next[item.key] = item.value;
            }
            // Geri uyum: eski workingHours/weekendHours alanlarını per-gün alanlara yay
            if (item.key === 'workingHours') {
              ['mondayHours','tuesdayHours','wednesdayHours','thursdayHours','fridayHours'].forEach((k) => {
                const key = k as ContactKeys;
                if (!next[key]) next[key] = item.value;
              });
            }
            if (item.key === 'weekendHours') {
              if (!next.saturdayHours) next.saturdayHours = item.value;
              if (!next.sundayHours) next.sundayHours = item.value;
            }
          });

          // Parse ranges from strings
          DAYS.forEach(({ key }) => {
            const parsed = parseRange(next[key]);
            nextRanges[key] = parsed;
            next[key] = parsed.closed ? 'Kapalı' : parsed.start && parsed.end ? `${parsed.start} - ${parsed.end}` : next[key];
          });

          const enforceExclusive = (keys: ContactKeys[]) => {
            const firstTrue = keys.find(k => nextFooterVisible[k]);
            if (firstTrue) {
              keys.forEach(k => { nextFooterVisible[k] = k === firstTrue; });
            }
          };
          enforceExclusive(PHONE_KEYS);
          enforceExclusive(EMAIL_KEYS);

          setForm(next);
          setRanges(nextRanges);
          setFooterVisible(nextFooterVisible);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchItems();
    fetch(SETTINGS_API)
      .then(r => r.json())
      .then((list: Array<{ key: string; value: string }>) => {
        if (!Array.isArray(list)) return;
        const get = (k: string) => list.find(s => s.key === k)?.value ?? '';
        if (get('wp_phone')) setWpPhone(get('wp_phone'));
        if (get('business_name')) setWpBusinessName(get('business_name'));
        if (get('wp_welcome_messages')) setWpWelcome(get('wp_welcome_messages'));
        if (get('wp_message')) setWpMessage(get('wp_message'));
      })
      .catch(() => {});
  }, []);

  const saveWpSettings = async () => {
    setSavingWp(true);
    try {
      await fetch(SETTINGS_API, {
        method: 'POST',
        headers,
        body: JSON.stringify([
          { key: 'wp_phone', value: wpPhone },
          { key: 'business_name', value: wpBusinessName },
          { key: 'wp_welcome_messages', value: wpWelcome },
          { key: 'wp_message', value: wpMessage },
        ]),
      });
      alert('WhatsApp widget ayarları kaydedildi');
    } catch {
      alert('WhatsApp ayarları kaydedilemedi');
    } finally {
      setSavingWp(false);
    }
  };

  const handleChange = (key: ContactKeys, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const parseRange = (value: string): DayRange => {
    if (!value) return { start: '09:00', end: '18:00', closed: false };
    const lower = value.toLowerCase();
    if (lower.includes('kapalı')) return { start: '', end: '', closed: true };
    const match = value.match(/(\d{2}:\d{2})\s*-\s*(\d{2}:\d{2})/);
    if (match) return { start: match[1], end: match[2], closed: false };
    return { start: '09:00', end: '18:00', closed: false };
  };

  const updateRange = (key: ContactKeys, patch: Partial<DayRange>) => {
    setRanges(prev => {
      const nextRange = { ...prev[key], ...patch } as DayRange;
      const nextAll = { ...prev, [key]: nextRange } as Record<ContactKeys, DayRange>;
      const value = nextRange.closed ? 'Kapalı' : (nextRange.start && nextRange.end ? `${nextRange.start} - ${nextRange.end}` : '');
      setForm(prevForm => ({ ...prevForm, [key]: value }));
      return nextAll;
    });
  };

  const toggleFooterVisible = (key: ContactKeys, checked: boolean) => {
    if (PHONE_KEYS.includes(key) && checked) {
      // Only one phone-related field should be shown in footer at a time
      setFooterVisible(prev => ({
        ...prev,
        phone: false,
        phone2: false,
        whatsapp: false,
        [key]: true,
      }));
      return;
    }
    if (EMAIL_KEYS.includes(key) && checked) {
      setFooterVisible(prev => ({
        ...prev,
        email: false,
        email2: false,
        [key]: true,
      }));
      return;
    }
    setFooterVisible(prev => ({ ...prev, [key]: checked }));
  };

  const save = async () => {
    setSaving(true);
    const payload = [
      ...Object.entries(form).map(([key, value]) => ({ key, value })),
      { key: 'footer.showContact', value: showFooterContact ? 'true' : 'false' },
      { key: 'footer.brandText', value: footerBrandText || FOOTER_BRAND_FALLBACK },
      ...FOOTER_KEYS.map(key => ({ key: `footer.show.${key}`, value: footerVisible[key] ? 'true' : 'false' })),
    ];
    try {
      await fetch(API, { method: 'POST', headers, body: JSON.stringify(payload) });
    } catch { /* ignore */ }
    setSaving(false);
  };

  const mapEmbed = useMemo(() => form.mapEmbed?.trim(), [form.mapEmbed]);
  const preview = useMemo(() => ({ ...PREVIEW_FALLBACK, ...form }), [form]);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#D91E26]"></div></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">İletişim Bilgileri</h1>
          <p className="text-gray-500 mt-1">Telefon, adres, sosyal ve harita bilgilerini güncelleyin</p>
        </div>
        <button onClick={save} disabled={saving} className="bg-[#D91E26] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[#B2151C] transition-colors disabled:opacity-60">
          {saving ? 'Kaydediliyor...' : 'Kaydet'}
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">İletişim</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {FIELD_CONFIG.slice(0, 4).map(field => (
            <div key={field.key}>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-gray-700">{field.label}</label>
                {FOOTER_KEYS.includes(field.key) && (
                  <label className="flex items-center gap-1 text-xs text-gray-600">
                    <input type="checkbox" checked={footerVisible[field.key]} onChange={e => toggleFooterVisible(field.key, e.target.checked)} className="w-4 h-4 rounded border-gray-300 text-[#D91E26] focus:ring-[#D91E26]" />
                    Footer
                  </label>
                )}
              </div>
              <input
                type={field.type || 'text'}
                value={form[field.key]}
                onChange={e => handleChange(field.key, e.target.value)}
                placeholder={field.placeholder}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Adres</h2>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Adres metni</span>
          <label className="flex items-center gap-1 text-xs text-gray-600">
            <input type="checkbox" checked={footerVisible.address} onChange={e => toggleFooterVisible('address', e.target.checked)} className="w-4 h-4 rounded border-gray-300 text-[#D91E26] focus:ring-[#D91E26]" />
            Footer
          </label>
        </div>
        <textarea
          value={form.address}
          onChange={e => handleChange('address', e.target.value)}
          rows={3}
          placeholder={FIELD_CONFIG.find(f => f.key === 'address')?.placeholder}
          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none resize-none"
        />
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Çalışma Saatleri (Günlük)</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {DAYS.map(({ key, label }) => (
            <div key={key} className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">{label}</label>
              <div className="flex items-center gap-2">
                <select
                  value={ranges[key]?.start}
                  onChange={e => updateRange(key, { start: e.target.value })}
                  disabled={ranges[key]?.closed}
                  className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none"
                >
                  {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <span className="text-gray-400">-</span>
                <select
                  value={ranges[key]?.end}
                  onChange={e => updateRange(key, { end: e.target.value })}
                  disabled={ranges[key]?.closed}
                  className="flex-1 px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none"
                >
                  {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input type="checkbox" checked={ranges[key]?.closed} onChange={e => updateRange(key, { closed: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-[#D91E26] focus:ring-[#D91E26]" />
                Kapalı
              </label>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Footer İletişim</h2>
            <p className="text-sm text-gray-500">Footer'da iletişim bloğunu göster/gizle</p>
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <input type="checkbox" checked={showFooterContact} onChange={e => setShowFooterContact(e.target.checked)} className="w-4 h-4 rounded border-gray-300 text-[#D91E26] focus:ring-[#D91E26]" />
            Footer'da göster
          </label>
        </div>

        <div className="mt-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Footer Marka Yazısı</label>
          <textarea
            value={footerBrandText}
            onChange={e => setFooterBrandText(e.target.value)}
            rows={3}
            placeholder={FOOTER_BRAND_FALLBACK}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none resize-none"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Sosyal & WhatsApp</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {['whatsapp','instagram','facebook','twitter'].map((k) => {
            const field = FIELD_CONFIG.find(f => f.key === k as ContactKeys)!;
            return (
              <div key={field.key}>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-sm font-medium text-gray-700">{field.label}</label>
                  <label className="flex items-center gap-1 text-xs text-gray-600">
                    <input type="checkbox" checked={footerVisible[field.key]} onChange={e => toggleFooterVisible(field.key, e.target.checked)} className="w-4 h-4 rounded border-gray-300 text-[#D91E26] focus:ring-[#D91E26]" />
                    Footer
                  </label>
                </div>
                <input
                  type={field.key === 'whatsapp' ? 'tel' : 'text'}
                  value={form[field.key]}
                  onChange={e => handleChange(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none"
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">WhatsApp Widget &amp; Teklif Yönlendirme</h2>
            <p className="text-sm text-gray-500">Sağ alttaki WhatsApp butonu ve iletişim formu yönlendirme ayarları</p>
          </div>
          <button onClick={saveWpSettings} disabled={savingWp} className="bg-[#D91E26] text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-[#B2151C] disabled:opacity-60">
            {savingWp ? 'Kaydediliyor...' : 'WhatsApp Kaydet'}
          </button>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp Numarası (Ülke kodu ile)</label>
            <input value={wpPhone} onChange={e => setWpPhone(e.target.value)} placeholder="905xxxxxxxxx" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Firma Adı (Widget Başlığı)</label>
            <input value={wpBusinessName} onChange={e => setWpBusinessName(e.target.value)} placeholder="TRAKYA İSKELE METAL" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Karşılama Mesajı</label>
            <textarea value={wpWelcome} onChange={e => setWpWelcome(e.target.value)} rows={3} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none resize-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Otomatik Mesaj Şablonu</label>
            <textarea value={wpMessage} onChange={e => setWpMessage(e.target.value)} rows={3} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none resize-none" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Harita</h2>
          <span className="text-xs text-gray-400">Google Maps embed linki ("Paylaş" &gt; "Haritayı yerleştir")</span>
        </div>
        <input
          value={form.mapEmbed}
          onChange={e => handleChange('mapEmbed', e.target.value)}
          placeholder="https://www.google.com/maps/embed?..."
          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none mb-4"
        />
        {mapEmbed ? (
          <div className="rounded-xl overflow-hidden border border-gray-100">
            <iframe src={mapEmbed} className="w-full h-72" allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"></iframe>
          </div>
        ) : (
          <div className="w-full h-40 rounded-xl border border-dashed border-gray-200 flex items-center justify-center text-gray-400 text-sm">Harita embed linki ekleyin</div>
        )}
      </div>

      {/* Önizleme: canlı olarak Contact bileşeni görünümü */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Bize <span className="text-[#D91E26]">Ulaşın</span></h2>
          <p className="text-gray-600">Formda yaptığınız değişiklikler burada canlı önizlenir</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8 items-start">
          {/* Form placeholder (sadece görünüm) */}
          <div className="bg-gray-50 rounded-3xl p-6 border border-gray-100">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Mesaj Gönderin</h3>
            <div className="space-y-4 text-sm text-gray-500">
              <div className="flex gap-3"><span className="w-24 font-semibold text-gray-700">Telefon</span><div className="text-gray-800">{preview.phone}{preview.phone2 ? ` / ${preview.phone2}` : ''}</div></div>
              <div className="flex gap-3"><span className="w-24 font-semibold text-gray-700">E-posta</span><div className="text-gray-800">{preview.email}{preview.email2 ? ` / ${preview.email2}` : ''}</div></div>
              <div className="flex gap-3"><span className="w-24 font-semibold text-gray-700">WhatsApp</span><div className="text-gray-800 break-all">{preview.whatsapp || '—'}</div></div>
              <div className="flex gap-3"><span className="w-24 font-semibold text-gray-700">Instagram</span><div className="text-gray-800 break-all">{preview.instagram || '—'}</div></div>
            </div>
          </div>

          {/* Info cards preview */}
          <div className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-[#D91E26] to-[#B2151C] rounded-2xl p-5 text-white">
                <h4 className="font-semibold text-lg mb-2">Telefon</h4>
                <p className="text-white/80">{preview.phone}</p>
                {preview.phone2 && <p className="text-white/80">{preview.phone2}</p>}
              </div>
              <div className="bg-gradient-to-br from-[#111317] to-[#1E222B] rounded-2xl p-5 text-white">
                <h4 className="font-semibold text-lg mb-2">E-posta</h4>
                <p className="text-white/80">{preview.email}</p>
                {preview.email2 && <p className="text-white/80">{preview.email2}</p>}
              </div>
            </div>

            <div className="bg-gray-50 rounded-2xl p-6 border border-gray-100">
              <h4 className="font-semibold text-gray-800 text-lg mb-2">Adres</h4>
              <p className="text-gray-600 whitespace-pre-line">{preview.address}</p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100">
              <h4 className="font-bold text-gray-800 text-lg mb-4">Çalışma Saatleri</h4>
              <div className="space-y-3 text-sm">
                {DAYS.map(({ key, label }) => (
                  <div key={key} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                    <span className="text-gray-600">{label}</span>
                    <span className="font-semibold text-gray-800">{preview[key] || '—'}</span>
                  </div>
                ))}
                <div className="flex justify-between items-center py-2"><span className="text-[#D91E26] font-medium">Şantiye Destek Hattı</span><span className="font-semibold text-[#D91E26]">7/24</span></div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-2xl overflow-hidden border border-gray-200">
          <iframe
            src={preview.mapEmbed}
            width="100%"
            height="320"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="w-full"
          ></iframe>
        </div>
      </div>
    </div>
  );
}
