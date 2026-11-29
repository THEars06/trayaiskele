'use client';

import { useState, useEffect, useRef } from 'react';
import { API_BASE, UPLOAD_API, getImageSrc } from '@/lib/api';

interface HeroItem {
  id: string;
  title: string;
  bgImage: string;
  href: string;
  order: number;
  isActive: boolean;
}

const API = `${API_BASE}/hero`;
const CONTACT_API = `${API_BASE}/contact-info`;

const DEFAULT_BANNER = {
  image: '/img/scaffolding-banner.jpg',
  title: 'Yükseklerde Maksimum Güvenlik,',
  highlight: 'Güçlü İskele Sistemleri',
  description:
    'Dış cephe, flanşlı ve kalıp altı iskele kiralama süreçlerinizde uluslararası standartlarda malzeme, hızlı lojistik ve uzman kurulum kadrosuyla projelerinize değer katıyoruz.',
};

const DEFAULT_HIGHLIGHTS = [
  { label: 'TS EN 12810 / 12811', sub: 'Sertifikalı Sistemler' },
  { label: 'Hızlı Sevkiyat', sub: 'Trakya & Marmara Geneli' },
  { label: 'Anahtar Teslim', sub: 'Kurulum & Söküm Ekibi' },
  { label: 'Mühendislik', sub: 'Projelendirme & Statik Destek' },
];

export default function HeroManagePage() {
  const [items, setItems] = useState<HeroItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState<HeroItem | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', bgImage: '', href: '#services', order: 1, isActive: true });
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string>('');
  const [previewType, setPreviewType] = useState<'image' | 'video' | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Üst Banner (Kapak Görseli & Metinler)
  const [banner, setBanner] = useState(DEFAULT_BANNER);
  const [highlights, setHighlights] = useState(DEFAULT_HIGHLIGHTS);
  const [bannerPreview, setBannerPreview] = useState<string>('');
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [savingBanner, setSavingBanner] = useState(false);
  const bannerFileRef = useRef<HTMLInputElement>(null);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const isVideoUrl = (src: string) => /\.(mp4|webm|ogg)$/i.test(src || '');

  const shiftOrders = async (predicate: (item: HeroItem) => boolean, delta: number) => {
    const tasks = items
      .filter(predicate)
      .map(it => fetch(`${API}/${it.id}`, { method: 'PUT', headers, body: JSON.stringify({ order: it.order + delta }) }));
    if (tasks.length) await Promise.all(tasks);
  };

  const fetchItems = () => {
    Promise.all([
      fetch(API + '/admin', { headers }).then(r => r.json()).catch(() => []),
      fetch(CONTACT_API).then(r => r.json()).catch(() => []),
    ]).then(([heroData, contactData]) => {
      setItems(Array.isArray(heroData) ? heroData : []);
      if (Array.isArray(contactData)) {
        const map: Record<string, string> = {};
        contactData.forEach((item: { key: string; value: string }) => { map[item.key] = item.value; });
        const img = map['hero.bannerImage'] || DEFAULT_BANNER.image;
        setBanner({
          image: img,
          title: map['hero.bannerTitle'] || DEFAULT_BANNER.title,
          highlight: map['hero.bannerHighlight'] || DEFAULT_BANNER.highlight,
          description: map['hero.bannerDescription'] || DEFAULT_BANNER.description,
        });
        if (map['hero.highlights']) {
          try {
            const parsed = JSON.parse(map['hero.highlights']);
            if (Array.isArray(parsed) && parsed.length === 4) setHighlights(parsed);
          } catch { /* fallback */ }
        }
        setBannerPreview(getImageSrc(img));
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchItems(); }, []);

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBanner(true);
    const objectUrl = URL.createObjectURL(file);
    setBannerPreview(objectUrl);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch(UPLOAD_API, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      setBanner(prev => ({ ...prev, image: data.url }));
      setBannerPreview(getImageSrc(data.url));
    } catch {
      alert('Banner görseli yüklenemedi');
    }
    setUploadingBanner(false);
  };

  const saveBanner = async () => {
    setSavingBanner(true);
    try {
      await fetch(CONTACT_API, {
        method: 'POST',
        headers,
        body: JSON.stringify([
          { key: 'hero.bannerImage', value: banner.image },
          { key: 'hero.bannerTitle', value: banner.title },
          { key: 'hero.bannerHighlight', value: banner.highlight },
          { key: 'hero.bannerDescription', value: banner.description },
          { key: 'hero.highlights', value: JSON.stringify(highlights) },
        ]),
      });
      alert('Üst banner kaydedildi');
    } catch {
      alert('Banner kaydedilemedi');
    } finally {
      setSavingBanner(false);
    }
  };

  const openNew = () => {
    setEditItem(null);
    setForm({ title: '', bgImage: '', href: '#services', order: items.length + 1, isActive: true });
    setPreview('');
    setPreviewType(null);
    setShowForm(true);
  };

  const openEdit = (item: HeroItem) => {
    setEditItem(item);
    setForm({ title: item.title, bgImage: item.bgImage, href: item.href, order: item.order, isActive: item.isActive });
    const resolved = getImageSrc(item.bgImage);
    setPreview(resolved);
    setPreviewType(isVideoUrl(resolved) ? 'video' : 'image');
    setShowForm(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    setPreviewType(file.type.startsWith('video') ? 'video' : 'image');
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch(UPLOAD_API, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      setForm(prev => ({ ...prev, bgImage: data.url }));
    } catch { alert('Görsel yüklenemedi'); }
    setUploading(false);
  };

  const save = async () => {
    const desired = form.order;

    if (editItem) {
      const current = editItem.order;
      if (desired < current) {
        await shiftOrders(it => it.id !== editItem.id && it.order >= desired && it.order < current, +1);
      } else if (desired > current) {
        await shiftOrders(it => it.id !== editItem.id && it.order <= desired && it.order > current, -1);
      }
      await fetch(`${API}/${editItem.id}`, { method: 'PUT', headers, body: JSON.stringify(form) });
    } else {
      await shiftOrders(it => it.order >= desired, +1);
      await fetch(API, { method: 'POST', headers, body: JSON.stringify(form) });
    }
    setShowForm(false);
    fetchItems();
  };

  const remove = async (id: string) => {
    if (!confirm('Silmek istediğinize emin misiniz?')) return;
    await fetch(`${API}/${id}`, { method: 'DELETE', headers });
    fetchItems();
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#D91E26]"></div></div>;

  return (
    <div className="space-y-8">
      {/* Üst Banner (Kapak Görseli & Metinleri) */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Üst Banner (Ana Kapak)</h1>
            <p className="text-gray-500 mt-1 text-sm">Ana sayfanın en üstündeki büyük kapak görselini ve başlık metinlerini düzenleyin</p>
          </div>
          <button
            onClick={saveBanner}
            disabled={savingBanner || uploadingBanner}
            className="bg-[#D91E26] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[#B2151C] transition-colors disabled:opacity-50 self-start sm:self-center"
          >
            {savingBanner ? 'Kaydediliyor...' : 'Banner Kaydet'}
          </button>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 items-start">
          {/* Banner Görsel Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Banner Arka Plan Görseli / Videosu</label>
            <input ref={bannerFileRef} type="file" accept="image/*,video/*" onChange={handleBannerUpload} className="hidden" />
            <div
              onClick={() => bannerFileRef.current?.click()}
              className="border-2 border-dashed border-gray-200 rounded-2xl p-3 cursor-pointer hover:border-[#D91E26] transition-colors text-center bg-gray-50/50"
            >
              {bannerPreview || banner.image ? (
                <div className="space-y-2">
                  <div className="relative h-56 w-full rounded-xl overflow-hidden bg-[#111317]">
                    {isVideoUrl(banner.image) ? (
                      <video src={bannerPreview || getImageSrc(banner.image)} className="w-full h-full object-cover" autoPlay loop muted playsInline />
                    ) : (
                      <img src={bannerPreview || getImageSrc(banner.image)} alt="Banner Önizleme" className="w-full h-full object-cover" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent flex items-end p-4 text-left">
                      <div>
                        <p className="text-white font-bold text-base leading-tight">
                          {banner.title} <span className="text-[#D91E26]">{banner.highlight}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500">
                    {uploadingBanner ? 'Yükleniyor...' : 'Yeni banner görseli veya video yüklemek için tıklayın'}
                  </p>
                </div>
              ) : (
                <div className="py-12">
                  <p className="text-sm text-gray-500">{uploadingBanner ? 'Yükleniyor...' : 'Banner görseli seçmek için tıklayın'}</p>
                </div>
              )}
            </div>
          </div>

          {/* Banner Metin Alanları */}
          <div className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ana Başlık (Beyaz)</label>
                <input
                  value={banner.title}
                  onChange={e => setBanner(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Vurgulu Başlık (Kırmızı)</label>
                <input
                  value={banner.highlight}
                  onChange={e => setBanner(prev => ({ ...prev, highlight: e.target.value }))}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Alt Açıklama</label>
              <textarea
                value={banner.description}
                onChange={e => setBanner(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none resize-none text-sm"
              />
            </div>
          </div>
        </div>

        {/* 4'lü Bilgi Kutuları (TS EN, Hızlı Sevkiyat, Anahtar Teslim, Mühendislik) */}
        <div className="mt-6 pt-6 border-t border-gray-100">
          <h3 className="text-sm font-semibold text-gray-900 mb-3">Banner Altı 4&apos;lü Bilgi Kutuları</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {highlights.map((item, idx) => (
              <div key={idx} className="p-3 bg-gray-50 rounded-xl border border-gray-200/80 space-y-2">
                <input
                  value={item.label}
                  onChange={e => {
                    const next = [...highlights];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setHighlights(next);
                  }}
                  placeholder="Başlık"
                  className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm font-semibold focus:ring-2 focus:ring-[#D91E26] outline-none"
                />
                <input
                  value={item.sub}
                  onChange={e => {
                    const next = [...highlights];
                    next[idx] = { ...next[idx], sub: e.target.value };
                    setHighlights(next);
                  }}
                  placeholder="Alt metin"
                  className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs text-gray-600 focus:ring-2 focus:ring-[#D91E26] outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 3'lü Vitrin Kartları */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Hero Vitrin Kartları</h2>
            <p className="text-gray-500 mt-1 text-sm">Üst banner altındaki 3&apos;lü görsel kartları yönetin</p>
          </div>
          <button onClick={openNew} className="bg-[#D91E26] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[#B2151C] transition-colors flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Yeni Kart Ekle
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map(item => (
            <div key={item.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden group">
              <div className="relative h-40 bg-gray-100">
                {isVideoUrl(item.bgImage) ? (
                  <video src={getImageSrc(item.bgImage)} className="w-full h-full object-cover" autoPlay loop muted playsInline />
                ) : (
                  <img src={getImageSrc(item.bgImage)} alt={item.title} className="w-full h-full object-cover" />
                )}
                <div className="absolute top-3 right-3 flex gap-2">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium backdrop-blur-sm ${item.isActive ? 'bg-green-500/80 text-white' : 'bg-gray-500/80 text-white'}`}>
                    {item.isActive ? 'Aktif' : 'Pasif'}
                  </span>
                </div>
                <div className="absolute top-3 left-3">
                  <span className="bg-black/50 text-white text-xs px-2 py-1 rounded-lg backdrop-blur-sm">#{item.order}</span>
                </div>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-gray-900 mb-1">{item.title}</h3>
                <p className="text-sm text-gray-400 truncate">{item.href}</p>
                <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100">
                  <button onClick={() => openEdit(item)} className="flex-1 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">Düzenle</button>
                  <button onClick={() => remove(item.id)} className="flex-1 py-2 text-sm font-medium text-red-500 hover:bg-red-50 rounded-lg transition-colors">Sil</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-lg shadow-2xl">
            <h2 className="text-xl font-bold text-gray-900 mb-6">{editItem ? 'Hero Kartı Düzenle' : 'Yeni Hero Kartı'}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Başlık</label>
                <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Arkaplan Görsel / Video</label>
                <input ref={fileRef} type="file" accept="image/*,video/*" onChange={handleFileUpload} className="hidden" />
                <div
                  onClick={() => fileRef.current?.click()}
                  className="border-2 border-dashed border-gray-200 rounded-xl p-4 cursor-pointer hover:border-[#D91E26] transition-colors text-center"
                >
                  {preview ? (
                    <div className="relative space-y-2">
                      {previewType === 'video' ? (
                        <video src={preview} className="w-full h-40 object-cover rounded-lg" autoPlay loop muted playsInline />
                      ) : (
                        <img src={preview} alt="Önizleme" className="w-full h-32 object-cover rounded-lg" />
                      )}
                      <p className="text-xs text-gray-400">Değiştirmek için tıklayın</p>
                    </div>
                  ) : (
                    <div className="py-4">
                      <svg className="w-8 h-8 mx-auto text-gray-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      <p className="text-sm text-gray-400">{uploading ? 'Yükleniyor...' : 'Görsel seçmek için tıklayın'}</p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Link (href)</label>
                <input value={form.href} onChange={e => setForm({ ...form, href: e.target.value })} placeholder="#services" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sıra</label>
                  <select value={form.order} onChange={e => setForm({ ...form, order: +e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none bg-white">
                    {Array.from({ length: Math.max(items.length + (editItem ? 0 : 1), 1) }, (_, idx) => idx + 1).map((opt) => (
                      <option key={opt} value={opt}>Sıra {opt}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-[#D91E26] focus:ring-[#D91E26]" />
                    <span className="text-sm font-medium text-gray-700">Aktif</span>
                  </label>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-8">
              <button onClick={() => setShowForm(false)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50">İptal</button>
              <button onClick={save} disabled={uploading} className="flex-1 px-4 py-2.5 bg-[#D91E26] text-white rounded-xl font-medium hover:bg-[#B2151C] disabled:opacity-50">{uploading ? 'Yükleniyor...' : 'Kaydet'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
