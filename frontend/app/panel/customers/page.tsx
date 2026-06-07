'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { API_BASE } from '@/lib/api';

interface Pet {
  id: string;
  name: string;
  species: string;
  breed: string;
}

interface Customer {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  note: string;
  createdAt: string;
  updatedAt: string;
  pets: Pet[];
  _count?: { visits: number };
}

interface PageResult {
  items: Customer[];
  total: number;
  page: number;
  totalPages: number;
}

const PAGE_SIZE = 20;

export default function CustomersPage() {
  const [result, setResult] = useState<PageResult>({ items: [], total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', address: '', note: '' });

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const fetchData = useCallback(async () => {
    setLoading(true);
    const q = new URLSearchParams({ page: String(page), limit: String(PAGE_SIZE) });
    if (search) q.set('search', search);
    try {
      const res = await fetch(`${API_BASE}/customers?${q}`, { headers });
      const data = await res.json();
      setResult({
        items: Array.isArray(data?.items) ? data.items : (Array.isArray(data) ? data : []),
        total: data?.total ?? 0,
        page: data?.page ?? 1,
        totalPages: data?.totalPages ?? 1,
      });
    } catch {
      setResult({ items: [], total: 0, page: 1, totalPages: 1 });
    }
    setLoading(false);
  }, [page, search]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openNew = () => {
    setEditCustomer(null);
    setForm({ fullName: '', phone: '', email: '', address: '', note: '' });
    setShowForm(true);
  };

  const openEdit = (c: Customer) => {
    setEditCustomer(c);
    setForm({ fullName: c.fullName, phone: c.phone, email: c.email, address: c.address, note: c.note });
    setShowForm(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editCustomer) {
        await fetch(`${API_BASE}/customers/${editCustomer.id}`, {
          method: 'PATCH', headers, body: JSON.stringify(form),
        });
      } else {
        await fetch(`${API_BASE}/customers`, {
          method: 'POST', headers, body: JSON.stringify(form),
        });
      }
      setShowForm(false);
      fetchData();
    } catch (err) {
      alert('Hata: ' + (err as Error).message);
    }
  };

  const remove = async (id: string) => {
    if (!confirm('Bu müşteriyi tüm geçmişiyle birlikte silmek istiyor musunuz?')) return;
    await fetch(`${API_BASE}/customers/${id}`, { method: 'DELETE', headers });
    fetchData();
  };

  const handleSearch = () => { setSearch(searchInput); setPage(1); };

  return (
    <div className="p-6 lg:p-8">
      <div className="max-w-[1400px] mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row gap-4 sm:items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Müşteriler</h1>
            <p className="text-sm text-gray-500 mt-1">Klinik müşterilerini ve hayvan kayıtlarını yönetin</p>
          </div>
          <button
            onClick={openNew}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--primary)] hover:opacity-90 text-white text-sm font-semibold rounded-xl shadow-sm transition-all"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4"/></svg>
            Yeni Müşteri
          </button>
        </div>

        {/* Search */}
        <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-5 shadow-sm">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"/></svg>
              <input
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                placeholder="İsim, telefon veya e-posta ile ara..."
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none bg-gray-50"
              />
            </div>
            <button onClick={handleSearch} className="px-5 py-2.5 bg-[var(--primary)] text-white text-sm font-semibold rounded-xl hover:opacity-90 transition-colors">Ara</button>
            {search && <button onClick={() => { setSearch(''); setSearchInput(''); setPage(1); }} className="px-4 py-2.5 text-sm text-gray-500 hover:text-red-500 border border-gray-200 rounded-xl">Temizle</button>}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1">Toplam Müşteri</p>
            <p className="text-2xl font-bold text-gray-900">{result.total}</p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1">Toplam Pet</p>
            <p className="text-2xl font-bold text-gray-900">{result.items.reduce((s, c) => s + (c.pets?.length ?? 0), 0)}</p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1">Bu Sayfada</p>
            <p className="text-2xl font-bold text-gray-900">{result.items.length}</p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1">Aktif Sayfa</p>
            <p className="text-2xl font-bold text-gray-900">{result.page} / {result.totalPages}</p>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-20 text-center">
              <div className="animate-spin rounded-full h-10 w-10 border-2 border-gray-200 border-t-[var(--primary)] mx-auto mb-3" />
              <p className="text-sm text-gray-400">Yükleniyor...</p>
            </div>
          ) : result.items.length === 0 ? (
            <div className="p-20 text-center">
              <p className="text-5xl mb-3">👥</p>
              <p className="text-gray-600 font-semibold">Henüz müşteri kaydı yok</p>
              <p className="text-sm text-gray-400 mt-1">Yeni müşteri eklemek için yukarıdaki butona tıklayın</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 text-left text-xs uppercase tracking-wider text-gray-500 font-semibold">
                    <th className="px-5 py-3">Müşteri</th>
                    <th className="px-5 py-3">İletişim</th>
                    <th className="px-5 py-3">Hayvanlar</th>
                    <th className="px-5 py-3 text-center">Ziyaret</th>
                    <th className="px-5 py-3">Kayıt</th>
                    <th className="px-5 py-3 text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {result.items.map(c => (
                    <tr key={c.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-5 py-3">
                        <Link href={`/panel/customers/${c.id}`} className="font-semibold text-gray-800 hover:text-[var(--primary)] transition-colors">{c.fullName}</Link>
                        {c.address && <p className="text-xs text-gray-400 truncate max-w-[200px]">{c.address}</p>}
                      </td>
                      <td className="px-5 py-3">
                        <p className="text-gray-700">{c.phone}</p>
                        {c.email && <p className="text-xs text-gray-400">{c.email}</p>}
                      </td>
                      <td className="px-5 py-3">
                        {(c.pets?.length ?? 0) === 0 ? (
                          <span className="text-xs text-gray-400">Pet yok</span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {(c.pets ?? []).slice(0, 3).map(p => (
                              <span key={p.id} className="inline-flex items-center gap-1 bg-[var(--primary)]/10 text-[var(--primary)] text-xs px-2 py-1 rounded-lg font-medium">
                                {p.species === 'kedi' ? '🐱' : p.species === 'köpek' ? '🐶' : '🐾'} {p.name}
                              </span>
                            ))}
                            {(c.pets?.length ?? 0) > 3 && <span className="text-xs text-gray-400 self-center">+{(c.pets?.length ?? 0) - 3}</span>}
                          </div>
                        )}
                      </td>
                      <td className="px-5 py-3 text-center">
                        <span className="inline-flex items-center justify-center min-w-[28px] px-2 py-1 bg-gray-100 text-gray-700 text-xs font-bold rounded-lg">{c._count?.visits ?? 0}</span>
                      </td>
                      <td className="px-5 py-3 text-xs text-gray-500">{new Date(c.createdAt).toLocaleDateString('tr-TR')}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/panel/customers/${c.id}`} title="Detay" className="p-2 text-gray-400 hover:text-[var(--primary)] hover:bg-gray-100 rounded-lg transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                          </Link>
                          <button onClick={() => openEdit(c)} title="Düzenle" className="p-2 text-gray-400 hover:text-blue-500 hover:bg-gray-100 rounded-lg transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                          </button>
                          <button onClick={() => remove(c.id)} title="Sil" className="p-2 text-gray-400 hover:text-red-500 hover:bg-gray-100 rounded-lg transition-colors">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {result.totalPages > 1 && (
            <div className="flex items-center justify-between px-5 py-4 border-t border-gray-100">
              <span className="text-sm text-gray-500">
                <span className="font-semibold text-gray-700">{(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, result.total)}</span> / {result.total} müşteri
              </span>
              <div className="flex items-center gap-1">
                <button onClick={() => setPage(1)} disabled={page === 1} className="w-8 h-8 rounded-lg text-sm disabled:opacity-30 hover:bg-gray-100">«</button>
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="w-8 h-8 rounded-lg text-sm disabled:opacity-30 hover:bg-gray-100">‹</button>
                <span className="px-3 text-sm font-medium text-gray-600">{page} / {result.totalPages}</span>
                <button onClick={() => setPage(p => Math.min(result.totalPages, p + 1))} disabled={page === result.totalPages} className="w-8 h-8 rounded-lg text-sm disabled:opacity-30 hover:bg-gray-100">›</button>
                <button onClick={() => setPage(result.totalPages)} disabled={page === result.totalPages} className="w-8 h-8 rounded-lg text-sm disabled:opacity-30 hover:bg-gray-100">»</button>
              </div>
            </div>
          )}
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
                <h2 className="text-lg font-bold text-gray-900">
                  {editCustomer ? 'Müşteri Düzenle' : 'Yeni Müşteri Ekle'}
                </h2>
                <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
              </div>
              <form onSubmit={submit} className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Ad Soyad <span className="text-red-500">*</span></label>
                    <input
                      required
                      value={form.fullName}
                      onChange={e => setForm({ ...form, fullName: e.target.value })}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none"
                      placeholder="Müşteri adı soyadı"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Telefon <span className="text-red-500">*</span></label>
                    <input
                      required
                      value={form.phone}
                      onChange={e => setForm({ ...form, phone: e.target.value })}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none"
                      placeholder="05XX XXX XX XX"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">E-posta</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none"
                      placeholder="ornek@mail.com"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Adres</label>
                    <textarea
                      value={form.address}
                      onChange={e => setForm({ ...form, address: e.target.value })}
                      rows={2}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none resize-none"
                      placeholder="Açık adres"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Not</label>
                    <textarea
                      value={form.note}
                      onChange={e => setForm({ ...form, note: e.target.value })}
                      rows={3}
                      className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] focus:border-[var(--primary)] outline-none resize-none"
                      placeholder="Müşteri ile ilgili genel notlar..."
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                  <button type="button" onClick={() => setShowForm(false)} className="px-5 py-2.5 text-sm text-gray-600 hover:bg-gray-100 rounded-xl transition-colors">İptal</button>
                  <button type="submit" className="px-5 py-2.5 text-sm bg-[var(--primary)] text-white font-semibold rounded-xl hover:opacity-90 transition-colors">
                    {editCustomer ? 'Güncelle' : 'Kaydet'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
