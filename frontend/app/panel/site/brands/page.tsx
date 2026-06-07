'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { API_BASE, UPLOAD_API, getImageSrc } from '@/lib/api';

const BRANDS_API = `${API_BASE}/brands`;

interface Brand { id: string; name: string; logo: string; order: number; isActive: boolean }

export default function BrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', logo: '', order: 0, isActive: true });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const headers = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token') || ''}` });

  const fetchBrands = async () => {
    const res = await fetch(BRANDS_API, { headers: headers() });
    if (res.ok) setBrands(await res.json());
    setLoading(false);
  };

  useEffect(() => { fetchBrands(); }, []);

  const openNew = () => { setEditId(null); setForm({ name: '', logo: '', order: 0, isActive: true }); setShowForm(true); };
  const openEdit = (b: Brand) => { setEditId(b.id); setForm({ name: b.name, logo: b.logo, order: b.order, isActive: b.isActive }); setShowForm(true); };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch(UPLOAD_API, { method: 'POST', headers: { Authorization: `Bearer ${localStorage.getItem('token') || ''}` }, body: fd });
    const data = await res.json();
    if (data.url) setForm(f => ({ ...f, logo: data.url }));
    setUploading(false);
    e.target.value = '';
  };

  const save = async () => {
    if (!form.name.trim()) return alert('Marka adı zorunludur');
    setSaving(true);
    const url = editId ? `${BRANDS_API}/${editId}` : BRANDS_API;
    const method = editId ? 'PATCH' : 'POST';
    const res = await fetch(url, { method, headers: headers(), body: JSON.stringify(form) });
    if (res.ok) { setShowForm(false); fetchBrands(); }
    else alert('Kaydedilemedi');
    setSaving(false);
  };

  const remove = async (id: string) => {
    if (!confirm('Bu marka silinsin mi?')) return;
    await fetch(`${BRANDS_API}/${id}`, { method: 'DELETE', headers: headers() });
    fetchBrands();
  };

  const toggle = async (b: Brand) => {
    await fetch(`${BRANDS_API}/${b.id}`, { method: 'PATCH', headers: headers(), body: JSON.stringify({ isActive: !b.isActive }) });
    fetchBrands();
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[var(--primary)]" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Markalar</h1>
          <p className="text-gray-500 mt-1">Petshop sayfasında gösterilen markaları yönetin</p>
        </div>
        <button onClick={openNew} className="bg-[var(--primary)] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[var(--primary-dark)] transition-colors flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4"/></svg>
          Marka Ekle
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-100 text-gray-600">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Logo</th>
              <th className="px-4 py-3 text-left font-medium">Marka Adı</th>
              <th className="px-4 py-3 text-center font-medium">Sıra</th>
              <th className="px-4 py-3 text-center font-medium">Durum</th>
              <th className="px-4 py-3 text-right font-medium">İşlem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {brands.map(b => (
              <tr key={b.id} className="hover:bg-gray-50/60 transition-colors">
                <td className="px-4 py-3">
                  {b.logo ? (
                    <div className="relative w-16 h-10 rounded-lg overflow-hidden border border-gray-100 bg-white">
                      <Image src={getImageSrc(b.logo)} alt={b.name} fill className="object-contain p-1" />
                    </div>
                  ) : (
                    <div className="w-16 h-10 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 text-xs">Logo yok</div>
                  )}
                </td>
                <td className="px-4 py-3 font-medium text-gray-800">{b.name}</td>
                <td className="px-4 py-3 text-center text-gray-500">{b.order}</td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => toggle(b)} className={`inline-flex px-3 py-1 rounded-lg text-xs font-medium transition-colors ${b.isActive ? 'bg-green-50 text-green-600 hover:bg-green-100' : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}>
                    {b.isActive ? 'Aktif' : 'Pasif'}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => openEdit(b)} className="text-blue-600 hover:text-blue-800 font-medium text-xs mr-3">Düzenle</button>
                  <button onClick={() => remove(b.id)} className="text-red-500 hover:text-red-700 font-medium text-xs">Sil</button>
                </td>
              </tr>
            ))}
            {brands.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-12 text-center text-gray-400">Henüz marka eklenmedi.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold">{editId ? 'Marka Düzenle' : 'Yeni Marka'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12"/></svg>
              </button>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Marka Adı *</label>
                <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none" placeholder="Royal Canin" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Logo</label>
                {form.logo && (
                  <div className="relative w-32 h-16 rounded-xl overflow-hidden border border-gray-200 bg-white mb-2">
                    <Image src={getImageSrc(form.logo)} alt="logo" fill className="object-contain p-2" />
                  </div>
                )}
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 border border-dashed border-gray-300 rounded-xl text-sm text-gray-600 hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                  {uploading ? 'Yükleniyor...' : 'Logo Yükle'}
                  <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
                </label>
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Sıra</label>
                  <input type="number" value={form.order} onChange={e => setForm(f => ({ ...f, order: parseInt(e.target.value) || 0 }))}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none" />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Durum</label>
                  <select value={form.isActive ? 'true' : 'false'} onChange={e => setForm(f => ({ ...f, isActive: e.target.value === 'true' }))}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none">
                    <option value="true">Aktif</option>
                    <option value="false">Pasif</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="flex gap-3 px-6 py-5 border-t border-gray-100">
              <button onClick={() => setShowForm(false)} className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl font-medium hover:bg-gray-50">İptal</button>
              <button onClick={save} disabled={saving} className="flex-1 bg-[var(--primary)] text-white py-3 rounded-xl font-medium hover:bg-[var(--primary-dark)] disabled:opacity-50">
                {saving ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
