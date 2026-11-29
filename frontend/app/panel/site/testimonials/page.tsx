'use client';

import { useState, useEffect } from 'react';
import { API_BASE } from '@/lib/api';

interface Testimonial { id: string; name: string; petName: string; petType: string; rating: number; text: string; isActive: boolean; order: number; }

const API = `${API_BASE}/testimonials`;
const CONTACT_API = `${API_BASE}/contact-info`;

export default function TestimonialsManagePage() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState<Testimonial | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', petName: '', petType: '', rating: 5, text: '', isActive: true, order: 1 });
  const [placeId, setPlaceId] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [savingKeys, setSavingKeys] = useState(false);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const fetchItems = () => {
    Promise.all([
      fetch(API, { headers }).then(r => r.json()).catch(() => []),
      fetch(CONTACT_API, { headers }).then(r => r.json()).catch(() => []),
    ]).then(([itemsData, contactData]) => {
      setItems(Array.isArray(itemsData) ? itemsData : []);
      if (Array.isArray(contactData)) {
        const map: Record<string, string> = {};
        contactData.forEach((item: any) => { map[item.key] = item.value; });
        setPlaceId(map['google.placeId'] || '');
        setApiKey(map['google.apiKey'] || '');
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  };
  useEffect(() => { fetchItems(); }, []);

  const openNew = () => { setEditItem(null); setForm({ name: '', petName: '', petType: '', rating: 5, text: '', isActive: true, order: items.length + 1 }); setShowForm(true); };
  const openEdit = (item: Testimonial) => { setEditItem(item); setForm({ name: item.name, petName: item.petName, petType: item.petType, rating: item.rating, text: item.text, isActive: item.isActive, order: item.order }); setShowForm(true); };

  const save = async () => {
    if (editItem) await fetch(`${API}/${editItem.id}`, { method: 'PUT', headers, body: JSON.stringify(form) });
    else await fetch(API, { method: 'POST', headers, body: JSON.stringify(form) });
    setShowForm(false); fetchItems();
  };

  const remove = async (id: string) => { if (!confirm('Silmek istediginize emin misiniz?')) return; await fetch(`${API}/${id}`, { method: 'DELETE', headers }); fetchItems(); };

  const saveKeys = async () => {
    setSavingKeys(true);
    try {
      await fetch(CONTACT_API, { method: 'POST', headers, body: JSON.stringify([{ key: 'google.placeId', value: placeId }, { key: 'google.apiKey', value: apiKey }]) });
    } catch { /* ignore */ }
    setSavingKeys(false);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#D91E26]"></div></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="text-2xl font-bold text-gray-900">Yorumlar Yonetimi</h1><p className="text-gray-500 mt-1">Musteri yorumlarini yonetin</p></div>
        <button onClick={openNew} className="bg-[#D91E26] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[#B2151C] transition-colors flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>Yeni Yorum
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Google Yorum Ayarları</h2>
            <p className="text-sm text-gray-500">Place ID ve API key girildiğinde Google yorumları otomatik eklenir</p>
          </div>
          <button onClick={saveKeys} disabled={savingKeys} className="bg-[#D91E26] text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-[#B2151C] disabled:opacity-60">{savingKeys ? 'Kaydediliyor...' : 'Kaydet'}</button>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Google Place ID</label>
            <input value={placeId} onChange={e => setPlaceId(e.target.value)} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Google API Key</label>
            <input value={apiKey} onChange={e => setApiKey(e.target.value)} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none" />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {items.map(item => (
          <div key={item.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4 flex-1">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#D91E26] to-[#B2151C] flex items-center justify-center text-white font-bold flex-shrink-0">{item.name.charAt(0)}</div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900">{item.name}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${item.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{item.isActive ? 'Aktif' : 'Pasif'}</span>
                  </div>
                  <p className="text-xs text-gray-400 mb-2">{item.petType} - {item.petName} | {'*'.repeat(item.rating)}</p>
                  <p className="text-sm text-gray-600">"{item.text}"</p>
                </div>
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
            <h2 className="text-xl font-bold text-gray-900 mb-6">{editItem ? 'Yorumu Duzenle' : 'Yeni Yorum'}</h2>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Musteri Adi</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Proje Adı</label><input value={form.petName} onChange={e => setForm({ ...form, petName: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Firma / Sektör</label><input value={form.petType} onChange={e => setForm({ ...form, petType: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none" /></div>
              </div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Yorum</label><textarea value={form.text} onChange={e => setForm({ ...form, text: e.target.value })} rows={3} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none resize-none" /></div>
              <div className="grid grid-cols-3 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Puan</label><input type="number" min={1} max={5} value={form.rating} onChange={e => setForm({ ...form, rating: +e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Sira</label><input type="number" value={form.order} onChange={e => setForm({ ...form, order: +e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none" /></div>
                <div className="flex items-end"><label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-[#D91E26] focus:ring-[#D91E26]" /><span className="text-sm font-medium text-gray-700">Aktif</span></label></div>
              </div>
            </div>
            <div className="flex gap-3 mt-8">
              <button onClick={() => setShowForm(false)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50">Iptal</button>
              <button onClick={save} className="flex-1 px-4 py-2.5 bg-[#D91E26] text-white rounded-xl font-medium hover:bg-[#B2151C]">Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
