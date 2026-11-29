'use client';

import { useEffect, useMemo, useState } from 'react';
import { API_BASE } from '@/lib/api';

interface QuoteItem {
  id: string;
  name: string;
  phone: string;
  email: string;
  service: string;
  note: string;
  date: string;
  time: string;
  status: string;
  source: string;
  createdAt: string;
}

const API = `${API_BASE}/appointments`;

const STATUS_META: Record<string, { label: string; cls: string }> = {
  pending: { label: 'Bekliyor', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  confirmed: { label: 'Görüşüldü', cls: 'bg-blue-50 text-blue-700 border-blue-200' },
  completed: { label: 'Tamamlandı', cls: 'bg-green-50 text-green-700 border-green-200' },
  cancelled: { label: 'İptal', cls: 'bg-red-50 text-red-600 border-red-200' },
};

const normalizeWaPhone = (raw: string) => {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 11 && digits.startsWith('0')) return `90${digits.slice(1)}`;
  if (digits.length === 10 && digits.startsWith('5')) return `90${digits}`;
  return digits;
};

export default function QuotesManagePage() {
  const [items, setItems] = useState<QuoteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'calc' | 'contact'>('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<QuoteItem | null>(null);

  const getHeaders = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${typeof window !== 'undefined' ? localStorage.getItem('token') || '' : ''}`,
  });

  const fetchItems = async () => {
    try {
      const res = await fetch(API, { headers: getHeaders() });
      const data = await res.json();
      const list: QuoteItem[] = Array.isArray(data) ? data : (data?.items ?? []);
      setItems(list);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const isCalcQuote = (q: QuoteItem) =>
    (q.service || '').toLowerCase().includes('metraj') ||
    (q.note || '').includes('Hesaplanan Malzemeler');

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (filter === 'calc' && !isCalcQuote(item)) return false;
      if (filter === 'contact' && isCalcQuote(item)) return false;
      if (search.trim()) {
        const s = search.toLowerCase();
        return (
          (item.name || '').toLowerCase().includes(s) ||
          (item.phone || '').toLowerCase().includes(s) ||
          (item.service || '').toLowerCase().includes(s) ||
          (item.note || '').toLowerCase().includes(s)
        );
      }
      return true;
    });
  }, [items, filter, search]);

  const calcCount = useMemo(() => items.filter(isCalcQuote).length, [items]);
  const pendingCount = useMemo(() => items.filter((i) => i.status === 'pending').length, [items]);

  const updateStatus = async (id: string, status: string) => {
    await fetch(`${API}/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    });
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, status } : it)));
    if (selected?.id === id) setSelected((prev) => (prev ? { ...prev, status } : null));
  };

  const remove = async (id: string) => {
    if (!confirm('Bu talebi silmek istediğinize emin misiniz?')) return;
    await fetch(`${API}/${id}`, { method: 'DELETE', headers: getHeaders() });
    setItems((prev) => prev.filter((it) => it.id !== id));
    if (selected?.id === id) setSelected(null);
  };

  const openCustomerWp = (q: QuoteItem) => {
    const phone = normalizeWaPhone(q.phone);
    if (!phone) return;
    const text = `Merhaba ${q.name}, TRAKYA İSKELE METAL üzerinden ilettiğiniz "${q.service || 'İskele Kiralama'}" talebinizle ilgili dönüş yapıyoruz.`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, '_blank');
  };

  const formatDateTime = (iso: string) => {
    if (!iso) return '—';
    try {
      return new Date(iso).toLocaleString('tr-TR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#D91E26]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Teklif &amp; İskele Hesaplamaları</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Web sitesinden gelen tüm iskele metraj hesaplamalarını ve teklif taleplerini görüntüleyin
          </p>
        </div>
        <button
          onClick={fetchItems}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 hover:border-[#D91E26] text-gray-700 rounded-xl text-sm font-medium transition-colors self-start sm:self-center"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Yenile
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">Toplam Talep</p>
          <p className="text-3xl font-extrabold text-[#111317] mt-1">{items.length}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#D91E26]">İskele Hesaplaması</p>
          <p className="text-3xl font-extrabold text-[#D91E26] mt-1">{calcCount}</p>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-600">Bekleyen</p>
          <p className="text-3xl font-extrabold text-amber-600 mt-1">{pendingCount}</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all', label: `Tümü (${items.length})` },
            { id: 'calc', label: `İskele Hesaplamaları (${calcCount})` },
            { id: 'contact', label: `İletişim Talepleri (${items.length - calcCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as 'all' | 'calc' | 'contact')}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                filter === tab.id
                  ? 'bg-[#D91E26] text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Ad, telefon veya metraj ara..."
          className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none sm:w-64"
        />
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400">
          Henüz kayıtlı teklif veya iskele hesaplaması yok.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((q) => {
            const st = STATUS_META[q.status] || STATUS_META.pending;
            const calc = isCalcQuote(q);
            return (
              <div
                key={q.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 hover:border-[#D91E26]/30 transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold ${
                          calc ? 'bg-[#D91E26]/10 text-[#D91E26]' : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {calc ? 'İskele Hesaplama' : q.service || 'İletişim Talebi'}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold border ${st.cls}`}>
                        {st.label}
                      </span>
                      <span className="text-xs text-gray-400">{formatDateTime(q.createdAt)}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                      <h3 className="text-base font-bold text-[#111317]">{q.name}</h3>
                      <a href={`tel:${q.phone}`} className="text-sm font-medium text-[#D91E26] hover:underline">
                        {q.phone}
                      </a>
                      {q.email && <span className="text-sm text-gray-500">{q.email}</span>}
                    </div>

                    {q.note && (
                      <div className="mt-2 bg-gray-50 border border-gray-200/70 rounded-xl p-3.5 text-xs sm:text-sm text-gray-700 whitespace-pre-line font-mono leading-relaxed">
                        {q.note}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap lg:flex-col items-stretch gap-2 lg:w-44 flex-shrink-0">
                    <select
                      value={q.status || 'pending'}
                      onChange={(e) => updateStatus(q.id, e.target.value)}
                      className="px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 focus:ring-2 focus:ring-[#D91E26] outline-none"
                    >
                      <option value="pending">Bekliyor</option>
                      <option value="confirmed">Görüşüldü</option>
                      <option value="completed">Tamamlandı</option>
                      <option value="cancelled">İptal</option>
                    </select>

                    <button
                      onClick={() => openCustomerWp(q)}
                      className="px-3 py-2 bg-[#25D366] hover:bg-[#1ebe5d] text-white rounded-xl text-xs font-semibold transition-colors text-center"
                    >
                      WhatsApp&apos;tan Dön
                    </button>

                    <button
                      onClick={() => remove(q.id)}
                      className="px-3 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl text-xs font-semibold transition-colors text-center"
                    >
                      Sil
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
