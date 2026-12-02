'use client';

import { useEffect, useState } from 'react';
import { API_BASE, getImageSrc } from '@/lib/api';
import { uploadImage, authHeaders } from '@/lib/upload';

const API = `${API_BASE}/references`;

interface Item {
  id: string;
  name: string;
  logo: string;
  order: number;
  isActive: boolean;
}

export default function ReferencesAdminPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [existingLogo, setExistingLogo] = useState('');
  const [name, setName] = useState('');
  const [order, setOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState('');

  const fetchItems = async () => {
    const res = await fetch(`${API}/admin`, { headers: authHeaders() });
    if (res.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/panel/login';
      return;
    }
    if (res.ok) setItems(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  useEffect(() => {
    const urls = files.map((f) => URL.createObjectURL(f));
    setPreviews(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [files]);

  const openNew = () => {
    setEditId(null);
    setFiles([]);
    setExistingLogo('');
    setName('');
    setOrder(0);
    setIsActive(true);
    setProgress('');
    setShowForm(true);
  };

  const openEdit = (it: Item) => {
    setEditId(it.id);
    setFiles([]);
    setExistingLogo(it.logo);
    setName(it.name);
    setOrder(it.order);
    setIsActive(it.isActive);
    setProgress('');
    setShowForm(true);
  };

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files || []);
    setFiles(editId ? list.slice(0, 1) : list);
    e.target.value = '';
  };

  const save = async () => {
    if (!editId && files.length === 0) return alert('Lütfen en az bir logo / görsel seçin');
    setSaving(true);
    try {
      if (editId) {
        let logo = existingLogo;
        if (files[0]) {
          setProgress('Görsel yükleniyor...');
          logo = await uploadImage(files[0]);
        }
        const res = await fetch(`${API}/${editId}`, {
          method: 'PATCH',
          headers: authHeaders(),
          body: JSON.stringify({ name, logo, order, isActive }),
        });
        if (!res.ok) throw new Error('Kaydedilemedi');
      } else {
        for (let i = 0; i < files.length; i++) {
          setProgress(`${i + 1} / ${files.length} yükleniyor...`);
          const logo = await uploadImage(files[i]);
          const res = await fetch(API, {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ name: files.length === 1 ? name : '', logo, order, isActive }),
          });
          if (!res.ok) throw new Error('Kaydedilemedi');
        }
      }
      setShowForm(false);
      await fetchItems();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Bir hata oluştu');
      await fetchItems();
    } finally {
      setSaving(false);
      setProgress('');
    }
  };

  const remove = async (id: string) => {
    if (!confirm('Bu referans silinsin mi?')) return;
    await fetch(`${API}/${id}`, { method: 'DELETE', headers: authHeaders() });
    fetchItems();
  };

  const toggle = async (it: Item) => {
    await fetch(`${API}/${it.id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ isActive: !it.isActive }),
    });
    fetchItems();
  };

  if (loading)
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--primary)]" />
      </div>
    );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Referans Logoları</h1>
          <p className="text-gray-500 mt-1">
            Firma logoları / görselleri yükleyin. Sitede{' '}
            <a href="/referanslar" target="_blank" className="text-[var(--primary)] underline">
              /referanslar
            </a>{' '}
            sayfasında logo ızgarası olarak görünür.
          </p>
        </div>
        <button
          onClick={openNew}
          className="bg-[var(--primary)] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[var(--primary-dark)] transition-colors"
        >
          + Logo Ekle
        </button>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-500">
          Henüz referans eklenmemiş.
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
          {items.map((it) => (
            <div key={it.id} className="bg-white rounded-2xl border border-gray-100 p-3 flex flex-col gap-3">
              <div className="relative aspect-[3/2] bg-gray-50 rounded-xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={getImageSrc(it.logo)} alt={it.name} className="absolute inset-0 w-full h-full object-contain p-3" />
                {!it.isActive && (
                  <span className="absolute top-2 left-2 bg-gray-900/80 text-white text-xs px-2 py-1 rounded-full">Gizli</span>
                )}
              </div>
              <p className={`text-sm text-center line-clamp-2 ${it.name ? 'text-gray-700' : 'text-gray-400 italic'}`}>
                {it.name || 'İsimsiz'}
              </p>
              <div className="mt-auto flex items-center gap-2 text-xs">
                <button onClick={() => openEdit(it)} className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700">
                  Düzenle
                </button>
                <button onClick={() => toggle(it)} className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700">
                  {it.isActive ? 'Gizle' : 'Göster'}
                </button>
                <button onClick={() => remove(it.id)} className="ml-auto px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600">
                  Sil
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-900">{editId ? 'Referansı Düzenle' : 'Referans Logosu Ekle'}</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Logo / Görsel {editId ? '(değiştirmek için yeni dosya seçin)' : '(birden fazla seçebilirsiniz)'}
              </label>
              <input
                type="file"
                accept="image/*"
                multiple={!editId}
                onChange={onPick}
                className="block w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
              />
              <div className="mt-3 grid grid-cols-4 gap-2">
                {previews.length > 0
                  ? previews.map((p, i) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={i} src={p} alt="" className="aspect-square object-contain bg-gray-50 rounded-lg border border-gray-200 p-1" />
                    ))
                  : existingLogo && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={getImageSrc(existingLogo)} alt="" className="aspect-square object-contain bg-gray-50 rounded-lg border border-gray-200 p-1" />
                    )}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">İsim (isteğe bağlı)</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={!editId && files.length > 1}
                maxLength={255}
                placeholder="Firma adı"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none disabled:bg-gray-50"
              />
              {!editId && files.length > 1 && (
                <p className="text-xs text-gray-500 mt-1">Toplu eklemede isimler boş kaydedilir; sonra tek tek düzenleyebilirsiniz.</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sıra</label>
                <input
                  type="number"
                  value={order}
                  onChange={(e) => setOrder(+e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none"
                />
              </div>
              <label className="flex items-end gap-2 pb-2.5 cursor-pointer">
                <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
                <span className="text-sm text-gray-700">Sitede göster</span>
              </label>
            </div>

            {progress && <p className="text-sm text-gray-500">{progress}</p>}

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowForm(false)}
                disabled={saving}
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50 disabled:opacity-60"
              >
                İptal
              </button>
              <button
                onClick={save}
                disabled={saving}
                className="flex-1 px-4 py-2.5 bg-[var(--primary)] text-white rounded-xl font-medium hover:bg-[var(--primary-dark)] disabled:opacity-60"
              >
                {saving ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
