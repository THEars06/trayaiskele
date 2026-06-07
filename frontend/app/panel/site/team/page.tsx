'use client';

import { useState, useEffect, useRef } from 'react';
import { API_BASE, UPLOAD_API, getImageSrc } from '@/lib/api';
import CropModal from '@/app/panel/components/CropModal';

interface TeamMember { id: string; name: string; role: string; specialty: string; image: string; order: number; isActive: boolean; }

const API = `${API_BASE}/team`;
const CONTACT_API = `${API_BASE}/contact-info`;

export default function TeamManagePage() {
  const [items, setItems] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState<TeamMember | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', role: '', specialty: '', image: '', order: 1, isActive: true });
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const [cropSrc, setCropSrc] = useState('');
  const [showCrop, setShowCrop] = useState(false);
  const [heading, setHeading] = useState('Uzman Veteriner Kadromuz');
  const [subheading, setSubheading] = useState('Deneyimli ve güler yüzlü ekibimiz, evcil dostlarınıza en iyi bakımı sağlamak için burada.');
  const [savingMeta, setSavingMeta] = useState(false);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const fetchItems = () => { fetch(API, { headers }).then(r => r.json()).then(d => { setItems(d); setLoading(false); }).catch(() => setLoading(false)); };
  const fetchMeta = () => {
    fetch(CONTACT_API, { headers })
      .then(r => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const map: Record<string, string> = {};
          data.forEach((item: any) => { if (item?.key) map[item.key] = item.value; });
          if (map['team.title']) setHeading(map['team.title']);
          if (map['team.subtitle']) setSubheading(map['team.subtitle']);
        }
      })
      .catch(() => {});
  };
  useEffect(() => { fetchItems(); fetchMeta(); }, []);

  const openNew = () => { setEditItem(null); setForm({ name: '', role: '', specialty: '', image: '', order: items.length + 1, isActive: true }); setPreview(''); setShowForm(true); };
  const openEdit = (item: TeamMember) => { setEditItem(item); setForm({ name: item.name, role: item.role, specialty: item.specialty, image: item.image, order: item.order, isActive: item.isActive }); setPreview(item.image?.startsWith('/uploads') ? getImageSrc(item.image) : item.image); setShowForm(true); };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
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
  };

  const save = async () => {
    if (editItem) await fetch(`${API}/${editItem.id}`, { method: 'PUT', headers, body: JSON.stringify(form) });
    else await fetch(API, { method: 'POST', headers, body: JSON.stringify(form) });
    setShowForm(false); fetchItems();
  };

  const saveMeta = async () => {
    setSavingMeta(true);
    try {
      const payload = [
        { key: 'team.title', value: heading },
        { key: 'team.subtitle', value: subheading },
      ];
      await fetch(CONTACT_API, { method: 'POST', headers, body: JSON.stringify(payload) });
    } catch { /* ignore */ }
    setSavingMeta(false);
  };

  const remove = async (id: string) => { if (!confirm('Silmek istediginize emin misiniz?')) return; await fetch(`${API}/${id}`, { method: 'DELETE', headers }); fetchItems(); };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#35B5AA]"></div></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="text-2xl font-bold text-gray-900">Ekip Yonetimi</h1><p className="text-gray-500 mt-1">Ekip uyelerini yonetin</p></div>
        <button onClick={openNew} className="bg-[#35B5AA] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[#2a9a90] transition-colors flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>Yeni Uye
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Sayfa Başlığı</h2>
            <p className="text-gray-500 text-sm">Ekip sayfası hero metni</p>
          </div>
          <button onClick={saveMeta} disabled={savingMeta} className="bg-[#35B5AA] text-white px-4 py-2 rounded-xl font-medium hover:bg-[#2a9a90] transition-colors disabled:opacity-60">
            {savingMeta ? 'Kaydediliyor...' : 'Kaydet'}
          </button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Başlık</label>
            <input value={heading} onChange={e => setHeading(e.target.value)} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Alt Başlık</label>
            <textarea value={subheading} onChange={e => setSubheading(e.target.value)} rows={2} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none resize-none" />
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {items.map(item => (
          <div key={item.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {item.image ? (
              <img src={getImageSrc(item.image)} alt={item.name} className="w-full h-40 object-cover" />
            ) : (
              <div className="w-full h-40 bg-gray-100 flex items-center justify-center text-3xl font-bold text-gray-400">
                {item.name.charAt(0)}
              </div>
            )}
            <div className="p-5 text-center">
              <h3 className="font-semibold text-gray-900">{item.name}</h3>
              <p className="text-[#35B5AA] text-sm font-medium">{item.role}</p>
              <p className="text-gray-500 text-xs mt-1">{item.specialty}</p>
              <div className="flex items-center justify-center gap-2 mt-2">
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${item.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{item.isActive ? 'Aktif' : 'Pasif'}</span>
              </div>
              <div className="flex gap-2 justify-center mt-4">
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
            <h2 className="text-xl font-bold text-gray-900 mb-6">{editItem ? 'Uyeyi Duzenle' : 'Yeni Ekip Uyesi'}</h2>
            <div className="space-y-4">
              {/* Gorsel Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fotograf (1:1)</label>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                <div onClick={() => fileRef.current?.click()} className="cursor-pointer flex flex-col items-center">
                  {preview ? (
                    <div className="relative">
                      <img src={preview} alt="Onizleme" className="w-28 h-28 rounded-xl object-cover border-2 border-[#35B5AA]" />
                      <p className="text-xs text-gray-400 mt-1 text-center">Degistirmek icin tiklayin</p>
                    </div>
                  ) : (
                    <div className="w-28 h-28 rounded-xl border-2 border-dashed border-gray-200 flex items-center justify-center hover:border-[#35B5AA] transition-colors">
                      <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                    </div>
                  )}
                  {uploading && <p className="text-xs text-[#35B5AA] mt-1">Yukleniyor...</p>}
                </div>
              </div>

              <div><label className="block text-sm font-medium text-gray-700 mb-1">Ad Soyad</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Rol</label><input value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Uzmanlik</label><input value={form.specialty} onChange={e => setForm({ ...form, specialty: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Sira</label><input type="number" value={form.order} onChange={e => setForm({ ...form, order: +e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none" /></div>
                <div className="flex items-end"><label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-[#35B5AA] focus:ring-[#35B5AA]" /><span className="text-sm font-medium text-gray-700">Aktif</span></label></div>
              </div>
            </div>
            <div className="flex gap-3 mt-8">
              <button onClick={() => setShowForm(false)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50">Iptal</button>
              <button onClick={save} disabled={uploading} className="flex-1 px-4 py-2.5 bg-[#35B5AA] text-white rounded-xl font-medium hover:bg-[#2a9a90] disabled:opacity-50">{uploading ? 'Yukleniyor...' : 'Kaydet'}</button>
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
          } catch { alert('Gorsel yuklenemedi'); }
          setUploading(false);
          setShowCrop(false);
        }}
        title="Ekip Fotografı (1:1)"
      />
    </div>
  );
}
