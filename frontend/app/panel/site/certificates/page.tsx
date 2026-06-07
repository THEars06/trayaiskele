'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { API_BASE, UPLOAD_API, getImageSrc } from '@/lib/api';

const API = `${API_BASE}/certificates/admin`;

interface Certificate {
  id: string;
  title: string;
  organization: string;
  year: string;
  description: string;
  image: string;
  order: number;
  isActive: boolean;
}

const emptyForm = {
  title: '',
  organization: '',
  year: '',
  description: '',
  image: '',
  order: 0,
  isActive: true,
};

export default function CertificatesManagePage() {
  const [items, setItems] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [preview, setPreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const headers = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
  });

  const fetchItems = async () => {
    try {
      const res = await fetch(API, { headers: headers() });
      if (res.ok) setItems(await res.json());
    } catch { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => { fetchItems(); }, []);

  const openNew = () => {
    setEditId(null);
    setForm({ ...emptyForm, order: items.length + 1 });
    setPreview('');
    setShowForm(true);
  };

  const openEdit = (item: Certificate) => {
    setEditId(item.id);
    setForm({
      title: item.title,
      organization: item.organization,
      year: item.year,
      description: item.description,
      image: item.image,
      order: item.order,
      isActive: item.isActive,
    });
    setPreview(item.image ? getImageSrc(item.image) : '');
    setShowForm(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch(UPLOAD_API, {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('token') || ''}` },
        body: fd,
      });
      const data = await res.json();
      if (data.url) {
        setForm(f => ({ ...f, image: data.url }));
        setPreview(getImageSrc(data.url));
      } else {
        alert('Görsel yüklenemedi');
      }
    } catch {
      alert('Görsel yüklenemedi');
    }
    setUploading(false);
    e.target.value = '';
  };

  const save = async () => {
    if (!form.title.trim()) return alert('Başlık zorunludur');
    setSaving(true);
    const url = editId ? `${API_BASE}/certificates/${editId}` : `${API_BASE}/certificates`;
    const method = editId ? 'PUT' : 'POST';
    const res = await fetch(url, { method, headers: headers(), body: JSON.stringify(form) });
    if (res.ok) {
      setShowForm(false);
      fetchItems();
    } else {
      alert('Kaydedilemedi');
    }
    setSaving(false);
  };

  const remove = async (id: string) => {
    if (!confirm('Bu sertifika silinsin mi?')) return;
    await fetch(`${API_BASE}/certificates/${id}`, { method: 'DELETE', headers: headers() });
    fetchItems();
  };

  const toggle = async (item: Certificate) => {
    await fetch(`${API_BASE}/certificates/${item.id}`, {
      method: 'PUT',
      headers: headers(),
      body: JSON.stringify({ isActive: !item.isActive }),
    });
    fetchItems();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#35B5AA]" />
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sertifikalar</h1>
          <p className="text-gray-500 mt-1">Sertifika görsellerini ve bilgilerini yönetin</p>
        </div>
        <button
          onClick={openNew}
          className="bg-[#35B5AA] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[#2a9a90] transition-colors flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Sertifika Ekle
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map(item => (
          <div key={item.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="relative aspect-[4/3] bg-gray-50">
              {item.image ? (
                <Image src={getImageSrc(item.image)} alt={item.title} fill className="object-contain p-2" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-gray-300 text-sm">Görsel yok</div>
              )}
              <span className="absolute top-2 right-2 bg-[#35B5AA] text-white text-xs font-semibold px-2 py-0.5 rounded-full">
                {item.year || '—'}
              </span>
            </div>
            <div className="p-4">
              <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2">{item.title}</h3>
              <p className="text-sm text-[#35B5AA] mb-2 line-clamp-1">{item.organization}</p>
              <div className="flex items-center justify-between gap-2 mt-3">
                <button
                  onClick={() => toggle(item)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium ${item.isActive ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'}`}
                >
                  {item.isActive ? 'Aktif' : 'Pasif'}
                </button>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(item)} className="text-blue-600 text-xs font-medium">Düzenle</button>
                  <button onClick={() => remove(item.id)} className="text-red-500 text-xs font-medium">Sil</button>
                </div>
              </div>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <div className="col-span-full py-16 text-center text-gray-400 bg-white rounded-2xl border border-gray-100">
            Henüz sertifika eklenmedi.
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl p-6 sm:p-8 w-full max-w-lg shadow-2xl my-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">{editId ? 'Sertifika Düzenle' : 'Yeni Sertifika'}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sertifika Görseli</label>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                <div
                  onClick={() => fileRef.current?.click()}
                  className="border-2 border-dashed border-gray-200 rounded-xl p-4 cursor-pointer hover:border-[#35B5AA] transition-colors text-center min-h-[140px] flex items-center justify-center"
                >
                  {preview || form.image ? (
                    <div className="relative w-full h-40">
                      <Image src={preview || getImageSrc(form.image)} alt="Önizleme" fill className="object-contain" />
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400">{uploading ? 'Yükleniyor...' : 'Görsel seçmek için tıklayın'}</p>
                  )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Başlık *</label>
                <input
                  value={form.title}
                  onChange={e => setForm({ ...form, title: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kurum</label>
                <input
                  value={form.organization}
                  onChange={e => setForm({ ...form, organization: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Yıl</label>
                  <input
                    value={form.year}
                    onChange={e => setForm({ ...form, year: e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] outline-none"
                    placeholder="2024"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Sıra</label>
                  <input
                    type="number"
                    value={form.order}
                    onChange={e => setForm({ ...form, order: +e.target.value })}
                    className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Açıklama</label>
                <textarea
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] outline-none resize-none"
                />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={e => setForm({ ...form, isActive: e.target.checked })}
                  className="rounded border-gray-300 text-[#35B5AA] focus:ring-[#35B5AA]"
                />
                <span className="text-sm text-gray-700">Sitede göster</span>
              </label>
              <div className="flex gap-3 pt-4">
                <button onClick={() => setShowForm(false)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50">
                  İptal
                </button>
                <button
                  onClick={save}
                  disabled={saving || uploading}
                  className="flex-1 px-4 py-2.5 bg-[#35B5AA] text-white rounded-xl font-medium hover:bg-[#2a9a90] disabled:opacity-60"
                >
                  {saving ? 'Kaydediliyor...' : 'Kaydet'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



