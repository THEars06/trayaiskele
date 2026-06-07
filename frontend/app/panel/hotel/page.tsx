'use client';

import { useEffect, useRef, useState } from 'react';
import { API_BASE, UPLOAD_API, getImageSrc } from '@/lib/api';

interface RoomItem {
  id: string;
  name: string;
  description: string;
  detail?: string;
  features: string[];
  gallery: string[];
  coverImage?: string;
  price: string;
  period: string;
  order: number;
  popular: boolean;
  isActive: boolean;
}

const API = `${API_BASE}/hotel-rooms`;
const CONTACT_API = `${API_BASE}/contact-info`;
const DEFAULT_CONTENT = {
  title: 'Konforlu Konaklama Seçenekleri',
  subtitle: 'Her bütçeye uygun, konforlu ve güvenli konaklama seçenekleri sunuyoruz.',
};

const normalizeList = (value?: string | string[]) => {
  if (Array.isArray(value)) return value.filter(Boolean).map((f) => f.trim()).filter(Boolean);
  if (typeof value === 'string') return value.split(/[\n,]/).map((f) => f.trim()).filter(Boolean);
  return [];
};

export default function HotelManagePage() {
  const [items, setItems] = useState<RoomItem[]>([]);
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [savingContent, setSavingContent] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [editItem, setEditItem] = useState<RoomItem | null>(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    detail: '',
    featuresText: '',
    galleryText: '',
    coverImage: '',
    price: '',
    period: 'gece',
    order: 1,
    popular: false,
    isActive: true,
  });

  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const uploadSingle = async (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch(UPLOAD_API, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd });
    const data = await res.json();
    return data?.url as string;
  };

  const fetchItems = () => {
    setLoading(true);
    Promise.all([
      fetch(API).then((res) => res.json()).catch(() => []),
      fetch(CONTACT_API).then((res) => res.json()).catch(() => []),
    ])
      .then(([roomsData, contactData]) => {
        if (Array.isArray(roomsData)) {
          const normalized = roomsData
            .map((item: any) => ({
              id: item.id,
              name: item.name,
              description: item.description,
              detail: item.detail || '',
              features: normalizeList(item.features),
              gallery: normalizeList(item.gallery),
              coverImage: item.coverImage || '',
              price: item.price,
              period: item.period,
              order: item.order ?? 0,
              popular: !!item.popular,
              isActive: item.isActive !== false,
            }))
            .sort((a: RoomItem, b: RoomItem) => a.order - b.order);
          setItems(normalized);
        } else {
          setItems([]);
        }

        if (Array.isArray(contactData)) {
          const map: Record<string, string> = {};
          contactData.forEach((item: any) => { map[item.key] = item.value; });
          setContent({
            title: map['hotel.title'] || DEFAULT_CONTENT.title,
            subtitle: map['hotel.subtitle'] || DEFAULT_CONTENT.subtitle,
          });
        } else {
          setContent(DEFAULT_CONTENT);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const openNew = () => {
    setEditItem(null);
    setForm({
      name: '',
      description: '',
      detail: '',
      featuresText: '',
      galleryText: '',
      coverImage: '',
      price: '',
      period: 'gece',
      order: items.length + 1,
      popular: false,
      isActive: true,
    });
    setShowForm(true);
  };

  const openEdit = (item: RoomItem) => {
    setEditItem(item);
    setForm({
      name: item.name,
      description: item.description,
      detail: item.detail || '',
      featuresText: item.features.join('\n'),
      galleryText: item.gallery.join('\n'),
      coverImage: item.coverImage || '',
      price: item.price,
      period: item.period,
      order: item.order,
      popular: item.popular,
      isActive: item.isActive,
    });
    setShowForm(true);
  };

  const saveContent = async () => {
    setSavingContent(true);
    try {
      await fetch(CONTACT_API, {
        method: 'POST',
        headers,
        body: JSON.stringify([
          { key: 'hotel.title', value: content.title },
          { key: 'hotel.subtitle', value: content.subtitle },
        ]),
      });
    } catch {
      /* ignore */
    }
    setSavingContent(false);
  };

  const handleCoverUpload = async (file?: File) => {
    if (!file) return;
    setUploadingCover(true);
    try {
      const url = await uploadSingle(file);
      if (url) setForm((prev) => ({ ...prev, coverImage: url }));
    } catch {
      alert('Kapak görseli yüklenemedi');
    }
    setUploadingCover(false);
    if (coverInputRef.current) coverInputRef.current.value = '';
  };

  const handleGalleryUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingGallery(true);
    const urls: string[] = [];
    try {
      for (const file of Array.from(files)) {
        const url = await uploadSingle(file);
        if (url) urls.push(url);
      }
      if (urls.length > 0) {
        setForm((prev) => ({
          ...prev,
          galleryText: [prev.galleryText, ...urls].filter(Boolean).join('\n'),
        }));
      }
    } catch {
      alert('Galeri yüklenemedi');
    }
    setUploadingGallery(false);
    if (galleryInputRef.current) galleryInputRef.current.value = '';
  };

  const save = async () => {
    setSaving(true);
    const payload = {
      name: form.name,
      description: form.description,
      detail: form.detail,
      features: form.featuresText.split(/\n/).map((f) => f.trim()).filter(Boolean).join('\n'),
      gallery: form.galleryText.split(/\n/).map((f) => f.trim()).filter(Boolean).join('\n'),
      coverImage: form.coverImage,
      price: form.price,
      period: form.period,
      order: Number(form.order) || 0,
      popular: form.popular,
      isActive: form.isActive,
    };

    try {
      if (editItem) {
        await fetch(`${API}/${editItem.id}`, { method: 'PUT', headers, body: JSON.stringify(payload) });
      } else {
        await fetch(API, { method: 'POST', headers, body: JSON.stringify(payload) });
      }
      setShowForm(false);
      fetchItems();
    } catch {
      alert('Kaydedilirken bir sorun oluştu');
    }
    setSaving(false);
  };

  const remove = async (id: string) => {
    if (!confirm('Silmek istediginize emin misiniz?')) return;
    await fetch(`${API}/${id}`, { method: 'DELETE', headers });
    fetchItems();
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#35B5AA]"></div></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pet Otel Oda Tipleri</h1>
          <p className="text-gray-500 mt-1">Odaları ekleyin, detay ve galeri ile zenginleştirin</p>
        </div>
        <button
          onClick={openNew}
          className="bg-[#35B5AA] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[#2a9a90] transition-colors flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Yeni Oda Ekle
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Sayfa Başlıkları</h2>
            <p className="text-sm text-gray-500">Pet Hotel oda listesi başlık ve açıklaması</p>
          </div>
          <button onClick={saveContent} disabled={savingContent} className="bg-[#35B5AA] text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-[#2a9a90] disabled:opacity-60">
            {savingContent ? 'Kaydediliyor...' : 'Kaydet'}
          </button>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Başlık</label>
            <input value={content.title} onChange={(e) => setContent((prev) => ({ ...prev, title: e.target.value }))} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Alt Başlık</label>
            <input value={content.subtitle} onChange={(e) => setContent((prev) => ({ ...prev, subtitle: e.target.value }))} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Sıra</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Kapak</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Oda</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Fiyat</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Özellikler</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Durum</th>
              <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-600">{item.order}</td>
                <td className="px-6 py-4">
                  {item.coverImage ? (
                    <img src={getImageSrc(item.coverImage)} alt={item.name} className="w-14 h-14 rounded-xl object-cover border border-gray-100" />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-gray-100 border border-dashed border-gray-200 flex items-center justify-center text-gray-400 text-xs">Yok</div>
                  )}
                </td>
                <td className="px-6 py-4">
                  <div className="font-semibold text-gray-900 flex items-center gap-2">
                    {item.name}
                    {item.popular && <span className="text-xs px-2 py-0.5 rounded-full bg-[#35B5AA]/10 text-[#35B5AA]">Popüler</span>}
                  </div>
                  <div className="text-sm text-gray-500 mt-1 line-clamp-2">{item.description}</div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-800">{item.price}<span className="text-gray-500">/{item.period}</span></td>
                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-2">
                    {item.features.length === 0 && <span className="text-xs text-gray-400">Özellik eklenmedi</span>}
                    {item.features.map((f, idx) => (
                      <span key={idx} className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700">{f}</span>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${item.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {item.isActive ? 'Aktif' : 'Pasif'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right whitespace-nowrap">
                  <button onClick={() => openEdit(item)} className="text-blue-600 hover:text-blue-800 mr-3 text-sm font-medium">Düzenle</button>
                  <button onClick={() => remove(item.id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Sil</button>
                </td>
              </tr>
            ))}
            {items.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-10 text-center text-gray-500">Henüz oda eklenmedi.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-2xl shadow-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-6">{editItem ? 'Odayı Düzenle' : 'Yeni Oda'}</h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Oda Adı</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Fiyat</label>
                  <input
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none"
                    placeholder="₺350"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Periyot</label>
                  <input
                    value={form.period}
                    onChange={(e) => setForm({ ...form, period: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none"
                    placeholder="gece"
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kapak Görseli</label>
                <div className="flex items-center gap-4">
                  <div className="w-28 h-28 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden">
                    {form.coverImage ? (
                      <img src={getImageSrc(form.coverImage)} alt={form.name || 'Kapak'} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs text-gray-400">Seçilmedi</span>
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => coverInputRef.current?.click()}
                      disabled={uploadingCover}
                      className="px-3 py-2 rounded-lg bg-gray-100 text-sm font-medium text-gray-800 hover:bg-gray-200 disabled:opacity-60"
                    >
                      {uploadingCover ? 'Yükleniyor...' : 'Kapak Yükle'}
                    </button>
                    {form.coverImage && (
                      <button type="button" onClick={() => setForm((prev) => ({ ...prev, coverImage: '' }))} className="px-3 py-2 rounded-lg border text-sm font-medium text-gray-600 hover:bg-gray-50">
                        Kaldır
                      </button>
                    )}
                    <input
                      ref={coverInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleCoverUpload(e.target.files?.[0] || undefined)}
                    />
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Galeri (çoklu)</label>
                <textarea
                  value={form.galleryText}
                  onChange={(e) => setForm({ ...form, galleryText: e.target.value })}
                  rows={4}
                  placeholder="Her satıra bir görsel URL. Yüklediğiniz görseller otomatik eklenir."
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none"
                />
                <div className="flex items-center gap-3 mt-2">
                  <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    disabled={uploadingGallery}
                    className="px-3 py-2 rounded-lg bg-gray-100 text-sm font-medium text-gray-800 hover:bg-gray-200 disabled:opacity-60"
                  >
                    {uploadingGallery ? 'Yükleniyor...' : 'Galeriye Görsel Yükle'}
                  </button>
                  <input
                    ref={galleryInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => handleGalleryUpload(e.target.files)}
                  />
                </div>
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Açıklama</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none resize-none"
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Detay</label>
              <textarea
                value={form.detail}
                onChange={(e) => setForm({ ...form, detail: e.target.value })}
                rows={4}
                placeholder="Odaya özel ek detaylar"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none"
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Özellikler</label>
              <textarea
                value={form.featuresText}
                onChange={(e) => setForm({ ...form, featuresText: e.target.value })}
                rows={4}
                placeholder="Her satıra bir özellik yazın"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none"
              />
              <p className="text-xs text-gray-400 mt-1">Örnek: Günlük temizlik ↵ Premium mama ↵ Bahçe gezintisi</p>
            </div>

            <div className="grid md:grid-cols-3 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sıra</label>
                <input
                  type="number"
                  value={form.order}
                  onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none"
                />
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.popular}
                    onChange={(e) => setForm({ ...form, popular: e.target.checked })}
                    className="w-4 h-4 rounded border-gray-300 text-[#35B5AA] focus:ring-[#35B5AA]"
                  />
                  <span className="text-sm font-medium text-gray-700">Popüler</span>
                </label>
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    className="w-4 h-4 rounded border-gray-300 text-[#35B5AA] focus:ring-[#35B5AA]"
                  />
                  <span className="text-sm font-medium text-gray-700">Aktif</span>
                </label>
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button onClick={() => setShowForm(false)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50">İptal</button>
              <button onClick={save} disabled={saving || uploadingCover || uploadingGallery} className="flex-1 px-4 py-2.5 bg-[#35B5AA] text-white rounded-xl font-medium hover:bg-[#2a9a90] disabled:opacity-60">
                {saving ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
