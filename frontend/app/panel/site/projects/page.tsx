'use client';

import { useEffect, useState } from 'react';
import { API_BASE, getImageSrc } from '@/lib/api';
import { uploadImage, authHeaders } from '@/lib/upload';

const API = `${API_BASE}/projects`;

interface Project {
  id: string;
  title: string;
  description: string | null;
  cover: string;
  order: number;
  isActive: boolean;
  images: { id: string; image: string; order: number }[];
}

const emptyForm = { title: '', description: '', cover: '', order: 0, isActive: true, images: [] as string[] };

export default function ProjectsAdminPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState('');

  const fetchProjects = async () => {
    const res = await fetch(`${API}/admin`, { headers: authHeaders() });
    if (res.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/panel/login';
      return;
    }
    if (res.ok) setProjects(await res.json());
    setLoading(false);
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const openNew = () => {
    setEditId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (p: Project) => {
    setEditId(p.id);
    setForm({
      title: p.title,
      description: p.description ?? '',
      cover: p.cover,
      order: p.order,
      isActive: p.isActive,
      images: p.images.map((i) => i.image),
    });
    setShowForm(true);
  };

  const pickCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading('Kapak yükleniyor...');
    try {
      const url = await uploadImage(file);
      setForm((f) => ({ ...f, cover: url }));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Yükleme başarısız');
    }
    setUploading('');
  };

  const pickImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = Array.from(e.target.files || []);
    e.target.value = '';
    if (!list.length) return;
    try {
      for (let i = 0; i < list.length; i++) {
        setUploading(`Görsel yükleniyor ${i + 1} / ${list.length}...`);
        const url = await uploadImage(list[i]);
        setForm((f) => ({ ...f, images: [...f.images, url] }));
      }
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Yükleme başarısız');
    }
    setUploading('');
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    setForm((f) => {
      const imgs = [...f.images];
      const j = idx + dir;
      if (j < 0 || j >= imgs.length) return f;
      [imgs[idx], imgs[j]] = [imgs[j], imgs[idx]];
      return { ...f, images: imgs };
    });
  };

  const removeImage = (idx: number) => setForm((f) => ({ ...f, images: f.images.filter((_, i) => i !== idx) }));

  const save = async () => {
    if (!form.title.trim()) return alert('Proje başlığı zorunludur');
    setSaving(true);
    try {
      const res = await fetch(editId ? `${API}/${editId}` : API, {
        method: editId ? 'PATCH' : 'POST',
        headers: authHeaders(),
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Kaydedilemedi');
      setShowForm(false);
      await fetchProjects();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Bir hata oluştu');
    }
    setSaving(false);
  };

  const remove = async (id: string) => {
    if (!confirm('Bu proje silinsin mi?')) return;
    await fetch(`${API}/${id}`, { method: 'DELETE', headers: authHeaders() });
    fetchProjects();
  };

  const toggle = async (p: Project) => {
    await fetch(`${API}/${p.id}`, {
      method: 'PATCH',
      headers: authHeaders(),
      body: JSON.stringify({ isActive: !p.isActive }),
    });
    fetchProjects();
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
          <h1 className="text-2xl font-bold text-gray-900">Projeler</h1>
          <p className="text-gray-500 mt-1">
            Tamamlanan projeleri ekleyin. Sitede{' '}
            <a href="/projeler" target="_blank" className="text-[var(--primary)] underline">
              /projeler
            </a>{' '}
            sayfasında listelenir.
          </p>
        </div>
        <button
          onClick={openNew}
          className="bg-[var(--primary)] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[var(--primary-dark)] transition-colors"
        >
          + Proje Ekle
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-500">Henüz proje eklenmemiş.</div>
      ) : (
        <div className="space-y-3">
          {projects.map((p) => {
            const cover = p.cover || p.images[0]?.image || '';
            return (
              <div key={p.id} className="bg-white rounded-2xl border border-gray-100 p-4 flex flex-wrap sm:flex-nowrap items-center gap-4">
                <div className="relative w-28 h-20 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0">
                  {cover && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={getImageSrc(cover)} alt={p.title} className="absolute inset-0 w-full h-full object-cover" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900 truncate">{p.title}</h3>
                    {!p.isActive && <span className="bg-gray-900/80 text-white text-xs px-2 py-0.5 rounded-full">Gizli</span>}
                  </div>
                  <p className="text-sm text-gray-500 line-clamp-1">{p.description || 'Açıklama yok'}</p>
                  <p className="text-xs text-gray-400 mt-1">
                    {p.images.length} görsel · Sıra: {p.order}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <button onClick={() => openEdit(p)} className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700">
                    Düzenle
                  </button>
                  <button onClick={() => toggle(p)} className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700">
                    {p.isActive ? 'Gizle' : 'Göster'}
                  </button>
                  <button onClick={() => remove(p.id)} className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600">
                    Sil
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-900">{editId ? 'Projeyi Düzenle' : 'Yeni Proje'}</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Başlık *</label>
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                maxLength={255}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Açıklama</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={5}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none resize-y"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Kapak görseli</label>
              <input
                type="file"
                accept="image/*"
                onChange={pickCover}
                className="block w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
              />
              {form.cover && (
                <div className="mt-3 flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={getImageSrc(form.cover)} alt="" className="w-32 h-20 object-cover rounded-lg border border-gray-200" />
                  <button onClick={() => setForm({ ...form, cover: '' })} className="text-xs text-red-600 hover:underline">
                    Kapağı kaldır
                  </button>
                </div>
              )}
              <p className="text-xs text-gray-500 mt-1">Boş bırakılırsa ilk proje görseli kapak olarak kullanılır.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Proje görselleri (birden fazla seçebilirsiniz)</label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={pickImages}
                className="block w-full text-sm text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-gray-100 file:text-gray-700 hover:file:bg-gray-200"
              />
              {form.images.length > 0 && (
                <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {form.images.map((img, idx) => (
                    <div key={img + idx} className="relative group">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={getImageSrc(img)} alt="" className="aspect-square object-cover rounded-lg border border-gray-200" />
                      <div className="absolute inset-x-0 bottom-0 flex justify-between p-1 bg-black/50 rounded-b-lg text-white text-xs">
                        <button onClick={() => moveImage(idx, -1)} disabled={idx === 0} className="px-1.5 disabled:opacity-30">
                          ←
                        </button>
                        <button onClick={() => removeImage(idx)} className="px-1.5 text-red-300">
                          Sil
                        </button>
                        <button onClick={() => moveImage(idx, 1)} disabled={idx === form.images.length - 1} className="px-1.5 disabled:opacity-30">
                          →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sıra</label>
                <input
                  type="number"
                  value={form.order}
                  onChange={(e) => setForm({ ...form, order: +e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none"
                />
              </div>
              <label className="flex items-end gap-2 pb-2.5 cursor-pointer">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
                <span className="text-sm text-gray-700">Sitede göster</span>
              </label>
            </div>

            {uploading && <p className="text-sm text-gray-500">{uploading}</p>}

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
                disabled={saving || !!uploading}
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
