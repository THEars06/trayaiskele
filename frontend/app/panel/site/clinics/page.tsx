'use client';

import { useEffect, useRef, useState } from 'react';
import { API_BASE, UPLOAD_API, getImageSrc } from '@/lib/api';
import CropModal from '@/app/panel/components/CropModal';

interface ClinicServiceItem {
  id: string;
  title: string;
  description: string;
  image: string;
  order: number;
  isActive: boolean;
}

const API = `${API_BASE}/clinic-services`;
const CONTACT_API = `${API_BASE}/contact-info`;
const DEFAULT_CONTENT = {
  title: 'Kapsamlı Veteriner Hizmetleri',
  subtitle: 'Evcil hayvanlarınızın sağlığı için ihtiyaç duyduğunuz tüm hizmetleri sunuyoruz.',
};

export default function ClinicsManagePage() {
  const [items, setItems] = useState<ClinicServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState<ClinicServiceItem | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', image: '', order: 1, isActive: true });
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [savingContent, setSavingContent] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const [cropSrc, setCropSrc] = useState('');
  const [showCrop, setShowCrop] = useState(false);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
  const formRef = useRef<HTMLDivElement>(null);

  const fetchItems = () => {
    Promise.all([
      fetch(API, { headers }).then(r => r.json()).catch(() => []),
      fetch(CONTACT_API, { headers }).then(r => r.json()).catch(() => []),
    ]).then(([data, contact]) => {
      const list = Array.isArray(data) ? data : [];
      setItems(list.sort((a: any, b: any) => (a?.order ?? 0) - (b?.order ?? 0)));
      if (Array.isArray(contact)) {
        const map: Record<string, string> = {};
        contact.forEach((item: any) => { map[item.key] = item.value; });
        setContent({
          title: map['clinics.title'] || DEFAULT_CONTENT.title,
          subtitle: map['clinics.subtitle'] || DEFAULT_CONTENT.subtitle,
        });
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchItems(); }, []);

  const openNew = () => {
    setEditItem(null);
    setForm({ title: '', description: '', image: '', order: items.length + 1, isActive: true });
    setPreview('');
    setShowForm(true);
  };

  const openEdit = (item: ClinicServiceItem) => {
    setEditItem(item);
    setForm({ title: item.title, description: item.description, image: item.image, order: item.order, isActive: item.isActive });
    setPreview(item.image ? getImageSrc(item.image) : '');
    setShowForm(true);
  };

  const save = async () => {
    if (editItem) await fetch(`${API}/${editItem.id}`, { method: 'PUT', headers, body: JSON.stringify(form) });
    else await fetch(API, { method: 'POST', headers, body: JSON.stringify(form) });
    setShowForm(false);
    fetchItems();
  };

  const remove = async (id: string) => {
    if (!confirm('Silmek istediginize emin misiniz?')) return;
    await fetch(`${API}/${id}`, { method: 'DELETE', headers });
    fetchItems();
  };

  const saveContent = async () => {
    setSavingContent(true);
    try {
      await fetch(CONTACT_API, {
        method: 'POST',
        headers,
        body: JSON.stringify([
          { key: 'clinics.title', value: content.title },
          { key: 'clinics.subtitle', value: content.subtitle },
        ]),
      });
    } catch {}
    setSavingContent(false);
  };

  useEffect(() => {
    if (showForm && formRef.current) formRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [showForm]);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#35B5AA]"></div></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Veteriner Klinik Hizmetleri</h1>
          <p className="text-gray-500 mt-1">Klinikler sayfasında gözüken hizmetleri yönetin</p>
        </div>
        <button onClick={openNew} className="bg-[#35B5AA] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[#2a9a90] transition-colors flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Yeni Ekle
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Sayfa Başlıkları</h2>
            <p className="text-sm text-gray-500">Veteriner Klinikleri sayfasında gözüken başlıklar</p>
          </div>
          <button onClick={saveContent} disabled={savingContent} className="bg-[#35B5AA] text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-[#2a9a90] disabled:opacity-60">
            {savingContent ? 'Kaydediliyor...' : 'Kaydet'}
          </button>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Başlık</label>
            <input value={content.title} onChange={e => setContent(prev => ({ ...prev, title: e.target.value }))} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Alt Başlık</label>
            <input value={content.subtitle} onChange={e => setContent(prev => ({ ...prev, subtitle: e.target.value }))} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Sıra</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Görsel</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Başlık</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Açıklama</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Durum</th>
              <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {items.map(item => (
              <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-600">{item.order}</td>
                <td className="px-6 py-4">
                  {item.image ? (
                    <img src={getImageSrc(item.image)} alt={item.title} className="w-12 aspect-square object-cover rounded-lg" />
                  ) : (
                    <div className="w-12 aspect-square rounded-lg bg-gray-100 border border-dashed border-gray-200 flex items-center justify-center text-gray-400 text-xs">Yok</div>
                  )}
                </td>
                <td className="px-6 py-4 font-medium text-gray-900">{item.title}</td>
                <td className="px-6 py-4 text-sm text-gray-500 max-w-md">{item.description}</td>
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
                <td colSpan={5} className="px-6 py-10 text-center text-gray-500">Henüz hizmet eklenmedi.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div ref={formRef} className="bg-white rounded-2xl p-8 w-full max-w-2xl shadow-2xl">
            <h2 className="text-xl font-bold text-gray-900 mb-6">{editItem ? 'Hizmeti Düzenle' : 'Yeni Hizmet'}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Başlık</label>
                <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Açıklama</label>
                <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={4} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none resize-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Görsel (1:1)</label>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={async e => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      if (reader.result) {
                        setCropSrc(reader.result.toString());
                        setShowCrop(true);
                      }
                    };
                    reader.readAsDataURL(file);
                  }}
                  className="hidden"
                />
                <div
                  onClick={() => fileRef.current?.click()}
                  className="border-2 border-dashed border-gray-200 rounded-xl p-4 cursor-pointer hover:border-[#35B5AA] transition-colors text-center"
                >
                  {preview || form.image ? (
                    <div className="space-y-2">
                      <img src={preview || getImageSrc(form.image)} alt="Görsel" className="w-full aspect-square object-cover rounded-xl" />
                      <p className="text-xs text-gray-400">Değiştirmek için tıklayın</p>
                    </div>
                  ) : (
                    <div className="py-4 text-sm text-gray-400">Görsel seçmek için tıklayın</div>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sıra</label>
                  <input type="number" value={form.order} onChange={e => setForm({ ...form, order: +e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none" />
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
              <button onClick={() => setShowForm(false)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50">İptal</button>
              <button onClick={save} disabled={uploading} className="flex-1 px-4 py-2.5 bg-[#35B5AA] text-white rounded-xl font-medium hover:bg-[#2a9a90] disabled:opacity-60">{uploading ? 'Yükleniyor...' : 'Kaydet'}</button>
            </div>
          </div>
        </div>
      )}

      <CropModal
        isOpen={showCrop}
        onClose={() => setShowCrop(false)}
        image={cropSrc}
        aspectRatio={1}
        targetWidth={1200}
        targetHeight={1200}
        onCrop={async (file) => {
          setUploading(true);
          const fd = new FormData();
          fd.append('file', file);
          try {
            const res = await fetch(UPLOAD_API, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd });
            const data = await res.json();
            setForm(prev => ({ ...prev, image: data.url }));
            setPreview(getImageSrc(data.url));
          } catch {
            alert('Görsel yüklenemedi');
          }
          setUploading(false);
        }}
        title="Klinik Hizmeti Görseli 1:1"
      />
    </div>
  );
}
