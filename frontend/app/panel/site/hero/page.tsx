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

export default function HeroManagePage() {
  const [items, setItems] = useState<HeroItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState<HeroItem | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', bgImage: '', href: '', order: 1, isActive: true });
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState<string>('');
  const [previewType, setPreviewType] = useState<'image' | 'video' | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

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
    fetch(API + '/admin', { headers })
      .then(r => r.json())
      .then(d => { setItems(d); setLoading(false); })
      .catch(() => setLoading(false));
  };

  useEffect(() => { fetchItems(); }, []);

  const openNew = () => {
    setEditItem(null);
    setForm({ title: '', bgImage: '', href: '', order: items.length + 1, isActive: true });
    setPreview('');
    setPreviewType(null);
    setShowForm(true);
  };

  const openEdit = (item: HeroItem) => {
    setEditItem(item);
    setForm({ title: item.title, bgImage: item.bgImage, href: item.href, order: item.order, isActive: item.isActive });
    const resolved = item.bgImage.startsWith('/uploads') ? getImageSrc(item.bgImage) : item.bgImage;
    setPreview(resolved);
    setPreviewType(isVideoUrl(resolved) ? 'video' : 'image');
    setShowForm(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    // Anlik onizleme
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
    } catch { alert('Gorsel yuklenemedi'); }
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
    if (!confirm('Silmek istediginize emin misiniz?')) return;
    await fetch(`${API}/${id}`, { method: 'DELETE', headers });
    fetchItems();
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#35B5AA]"></div></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Hero Yonetimi</h1>
          <p className="text-gray-500 mt-1">Ana sayfadaki hero kartlarini yonetin</p>
        </div>
        <button onClick={openNew} className="bg-[#35B5AA] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[#2a9a90] transition-colors flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Yeni Ekle
        </button>
      </div>

      {/* Kart Grid */}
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
                <button onClick={() => openEdit(item)} className="flex-1 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">Duzenle</button>
                <button onClick={() => remove(item.id)} className="flex-1 py-2 text-sm font-medium text-red-500 hover:bg-red-50 rounded-lg transition-colors">Sil</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-lg shadow-2xl">
            <h2 className="text-xl font-bold text-gray-900 mb-6">{editItem ? 'Hero Duzenle' : 'Yeni Hero'}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Baslik</label>
                <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none" />
              </div>

              {/* Gorsel Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Arkaplan Gorsel</label>
                <input ref={fileRef} type="file" accept="image/*,video/*" onChange={handleFileUpload} className="hidden" />
                <div
                  onClick={() => fileRef.current?.click()}
                  className="border-2 border-dashed border-gray-200 rounded-xl p-4 cursor-pointer hover:border-[#35B5AA] transition-colors text-center"
                >
                  {preview ? (
                    <div className="relative space-y-2">
                      {previewType === 'video' ? (
                        <video src={preview} className="w-full h-40 object-cover rounded-lg" autoPlay loop muted playsInline />
                      ) : (
                        <img src={preview} alt="Onizleme" className="w-full h-32 object-cover rounded-lg" />
                      )}
                      <p className="text-xs text-gray-400">Degistirmek icin tiklayin</p>
                    </div>
                  ) : (
                    <div className="py-4">
                      <svg className="w-8 h-8 mx-auto text-gray-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      <p className="text-sm text-gray-400">{uploading ? 'Yukleniyor...' : 'Gorsel secmek icin tiklayin'}</p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Link (href)</label>
                <input value={form.href} onChange={e => setForm({ ...form, href: e.target.value })} placeholder="/VeterinaryClinics" className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sira</label>
                  <select value={form.order} onChange={e => setForm({ ...form, order: +e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none bg-white">
                    {Array.from({ length: Math.max(items.length + (editItem ? 0 : 1), 1) }, (_, idx) => idx + 1).map((opt) => (
                      <option key={opt} value={opt}>Sira {opt}</option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-[#35B5AA] focus:ring-[#35B5AA]" />
                    <span className="text-sm font-medium text-gray-700">Aktif</span>
                  </label>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-8">
              <button onClick={() => setShowForm(false)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50">Iptal</button>
              <button onClick={save} disabled={uploading} className="flex-1 px-4 py-2.5 bg-[#35B5AA] text-white rounded-xl font-medium hover:bg-[#2a9a90] disabled:opacity-50">{uploading ? 'Yukleniyor...' : 'Kaydet'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
