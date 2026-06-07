'use client';

import { useState, useEffect } from 'react';
import { API_BASE } from '@/lib/api';

interface FaqItem { id: string; question: string; answer: string; order: number; isActive: boolean; }

const API = `${API_BASE}/faq`;

export default function FaqManagePage() {
  const [items, setItems] = useState<FaqItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState<FaqItem | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ question: '', answer: '', order: 1, isActive: true });

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const fetchItems = () => { fetch(API, { headers }).then(r => r.json()).then(d => { setItems(d); setLoading(false); }).catch(() => setLoading(false)); };
  useEffect(() => { fetchItems(); }, []);

  const openNew = () => { setEditItem(null); setForm({ question: '', answer: '', order: items.length + 1, isActive: true }); setShowForm(true); };
  const openEdit = (item: FaqItem) => { setEditItem(item); setForm({ question: item.question, answer: item.answer, order: item.order, isActive: item.isActive }); setShowForm(true); };

  const save = async () => {
    if (editItem) await fetch(`${API}/${editItem.id}`, { method: 'PUT', headers, body: JSON.stringify(form) });
    else await fetch(API, { method: 'POST', headers, body: JSON.stringify(form) });
    setShowForm(false); fetchItems();
  };

  const remove = async (id: string) => { if (!confirm('Silmek istediginize emin misiniz?')) return; await fetch(`${API}/${id}`, { method: 'DELETE', headers }); fetchItems(); };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#35B5AA]"></div></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="text-2xl font-bold text-gray-900">SSS Yonetimi</h1><p className="text-gray-500 mt-1">Sikca sorulan sorulari yonetin</p></div>
        <button onClick={openNew} className="bg-[#35B5AA] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[#2a9a90] transition-colors flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>Yeni Ekle
        </button>
      </div>

      <div className="space-y-4">
        {items.map(item => (
          <div key={item.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="bg-[#35B5AA]/10 text-[#35B5AA] w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold">{item.order}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${item.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{item.isActive ? 'Aktif' : 'Pasif'}</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{item.question}</h3>
                <p className="text-sm text-gray-500">{item.answer}</p>
              </div>
              <div className="flex gap-2 ml-4">
                <button onClick={() => openEdit(item)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">Duzenle</button>
                <button onClick={() => remove(item.id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Sil</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-lg shadow-2xl">
            <h2 className="text-xl font-bold text-gray-900 mb-6">{editItem ? 'Soruyu Duzenle' : 'Yeni Soru'}</h2>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Soru</label><input value={form.question} onChange={e => setForm({ ...form, question: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Cevap</label><textarea value={form.answer} onChange={e => setForm({ ...form, answer: e.target.value })} rows={4} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none resize-none" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Sira</label><input type="number" value={form.order} onChange={e => setForm({ ...form, order: +e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none" /></div>
                <div className="flex items-end"><label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-[#35B5AA] focus:ring-[#35B5AA]" /><span className="text-sm font-medium text-gray-700">Aktif</span></label></div>
              </div>
            </div>
            <div className="flex gap-3 mt-8">
              <button onClick={() => setShowForm(false)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50">Iptal</button>
              <button onClick={save} className="flex-1 px-4 py-2.5 bg-[#35B5AA] text-white rounded-xl font-medium hover:bg-[#2a9a90]">Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
