'use client';

import { useState, useEffect, useRef } from 'react';
import { API_BASE, UPLOAD_API, getImageSrc } from '@/lib/api';

interface AboutStat { id: string; number: string; label: string; order: number; }
interface AboutFeature { id: string; title: string; description: string; order: number; }
interface AboutContent {
  heroTitle: string;
  heroDescription: string;
  heroImage: string;
  missionText: string;
  visionText: string;
}

const API = `${API_BASE}/about`;
const CONTACT_API = `${API_BASE}/contact-info`;

export default function AboutManagePage() {
  const [tab, setTab] = useState<'stats' | 'features' | 'content'>('content');
  const [stats, setStats] = useState<AboutStat[]>([]);
  const [features, setFeatures] = useState<AboutFeature[]>([]);
  const [content, setContent] = useState<AboutContent>({
    heroTitle: '',
    heroDescription: '',
    heroImage: '',
    missionText: '',
    visionText: '',
  });
  const [loading, setLoading] = useState(true);
  const [savingContent, setSavingContent] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState<AboutStat | AboutFeature | null>(null);
  const [statForm, setStatForm] = useState({ number: '', label: '', order: 1 });
  const [featureForm, setFeatureForm] = useState({ title: '', description: '', order: 1 });
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const fetchData = () => {
    Promise.all([
      fetch(`${API}/stats`, { headers }).then(r => r.json()),
      fetch(`${API}/features`, { headers }).then(r => r.json()),
      fetch(CONTACT_API).then(r => r.json())
    ]).then(([s, f, c]) => {
      setStats(s);
      setFeatures(f);
      if (Array.isArray(c)) {
        const map: Record<string, string> = {};
        c.forEach((item: any) => { map[item.key] = item.value; });
        setContent({
          heroTitle: map['about.heroTitle'] || '',
          heroDescription: map['about.heroDescription'] || '',
          heroImage: map['about.heroImage'] || '',
          missionText: map['about.missionText'] || '',
          visionText: map['about.visionText'] || '',
        });
        if (map['about.heroImage']) setPreview(getImageSrc(map['about.heroImage']));
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  };
  useEffect(() => { fetchData(); }, []);

  const openNewStat = () => { setEditItem(null); setStatForm({ number: '', label: '', order: stats.length + 1 }); setShowForm(true); };
  const openEditStat = (item: AboutStat) => { setEditItem(item); setStatForm({ number: item.number, label: item.label, order: item.order }); setShowForm(true); };
  const openNewFeature = () => { setEditItem(null); setFeatureForm({ title: '', description: '', order: features.length + 1 }); setShowForm(true); };
  const openEditFeature = (item: AboutFeature) => { setEditItem(item); setFeatureForm({ title: item.title, description: item.description, order: item.order }); setShowForm(true); };

  const saveStat = async () => {
    if (editItem) await fetch(`${API}/stats/${editItem.id}`, { method: 'PUT', headers, body: JSON.stringify(statForm) });
    else await fetch(`${API}/stats`, { method: 'POST', headers, body: JSON.stringify(statForm) });
    setShowForm(false); fetchData();
  };
  const saveFeature = async () => {
    if (editItem) await fetch(`${API}/features/${editItem.id}`, { method: 'PUT', headers, body: JSON.stringify(featureForm) });
    else await fetch(`${API}/features`, { method: 'POST', headers, body: JSON.stringify(featureForm) });
    setShowForm(false); fetchData();
  };

  const removeStat = async (id: string) => { if (!confirm('Silmek istediginize emin misiniz?')) return; await fetch(`${API}/stats/${id}`, { method: 'DELETE', headers }); fetchData(); };
  const removeFeature = async (id: string) => { if (!confirm('Silmek istediginize emin misiniz?')) return; await fetch(`${API}/features/${id}`, { method: 'DELETE', headers }); fetchData(); };

  const saveContent = async () => {
    setSavingContent(true);
    const entries: [string, string][] = [
      ['about.heroTitle', content.heroTitle],
      ['about.heroDescription', content.heroDescription],
      ['about.heroImage', content.heroImage],
      ['about.missionText', content.missionText],
      ['about.visionText', content.visionText],
    ];
    await Promise.all(
      entries.map(([key, value]) => fetch(CONTACT_API, { method: 'POST', headers, body: JSON.stringify({ key, value }) }))
    );
    setSavingContent(false);
    alert('Kaydedildi');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch(UPLOAD_API, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd });
      const data = await res.json();
      setContent(prev => ({ ...prev, heroImage: data.url }));
      setPreview(getImageSrc(data.url));
    } catch { alert('Gorsel yuklenemedi'); }
    setUploading(false);
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#D91E26]"></div></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="text-2xl font-bold text-gray-900">Hakkımızda Yonetimi</h1><p className="text-gray-500 mt-1">Istatistikler ve ozellikleri yonetin</p></div>
        {tab !== 'content' && (
          <button onClick={tab === 'stats' ? openNewStat : openNewFeature} className="bg-[#D91E26] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[#B2151C] transition-colors flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>Yeni Ekle
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab('content')} className={`px-6 py-2.5 rounded-xl font-medium transition-colors ${tab === 'content' ? 'bg-[#D91E26] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Sayfa Icerigi</button>
        <button onClick={() => setTab('stats')} className={`px-6 py-2.5 rounded-xl font-medium transition-colors ${tab === 'stats' ? 'bg-[#D91E26] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Istatistikler ({stats.length})</button>
        <button onClick={() => setTab('features')} className={`px-6 py-2.5 rounded-xl font-medium transition-colors ${tab === 'features' ? 'bg-[#D91E26] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Ozellikler ({features.length})</button>
      </div>

      {tab === 'stats' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map(item => (
            <div key={item.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 text-center">
              <div className="text-3xl font-bold text-[#D91E26] mb-2">{item.number}</div>
              <div className="text-gray-600 text-sm mb-4">{item.label}</div>
              <div className="text-xs text-gray-400 mb-3">Sıra: {item.order}</div>
              <div className="flex gap-2 justify-center">
                <button onClick={() => openEditStat(item)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">Duzenle</button>
                <button onClick={() => removeStat(item.id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Sil</button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        tab === 'features' ? (
          <div className="space-y-4">
            {features.map(item => (
              <div key={item.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-start justify-between">
                  <div><h3 className="font-semibold text-gray-900 mb-1">{item.title}</h3><p className="text-gray-600 text-sm">{item.description}</p><span className="text-xs text-gray-400 mt-2 inline-block">Sıra: {item.order}</span></div>
                  <div className="flex gap-2 ml-4">
                    <button onClick={() => openEditFeature(item)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">Duzenle</button>
                    <button onClick={() => removeFeature(item.id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Sil</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Sayfa Icerigi</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Baslik</label>
                <input value={content.heroTitle} onChange={e => setContent({ ...content, heroTitle: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none" placeholder="Neden Trakya İskele Metal?" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Aciklama</label>
                <textarea value={content.heroDescription} onChange={e => setContent({ ...content, heroDescription: e.target.value })} rows={3} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none resize-none" placeholder="2014'ten bu yana..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kapak Gorsel</label>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                <div onClick={() => fileRef.current?.click()} className="border-2 border-dashed border-gray-200 rounded-xl p-3 cursor-pointer hover:border-[#D91E26] transition-colors inline-flex flex-col items-center justify-center w-56">
                  {preview || content.heroImage ? (
                    <div className="space-y-2 w-full text-center">
                      <img src={preview || getImageSrc(content.heroImage)} alt="Kapak" className="w-48 h-48 mx-auto object-cover rounded-xl" />
                      <p className="text-xs text-gray-400">Değiştirmek için tıklayın</p>
                    </div>
                  ) : (
                    <div className="py-6 text-sm text-gray-400 text-center">Görsel seçmek için tıklayın</div>
                  )}
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Misyon</label>
                  <textarea value={content.missionText} onChange={e => setContent({ ...content, missionText: e.target.value })} rows={4} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none resize-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Vizyon</label>
                  <textarea value={content.visionText} onChange={e => setContent({ ...content, visionText: e.target.value })} rows={4} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none resize-none" />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button onClick={fetchData} className="px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50">Iptal</button>
                <button onClick={saveContent} disabled={savingContent || uploading} className="px-4 py-2.5 bg-[#D91E26] text-white rounded-xl font-medium hover:bg-[#B2151C] disabled:opacity-60">{savingContent ? 'Kaydediliyor...' : 'Kaydet'}</button>
              </div>
            </div>
          </div>
        )
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-lg shadow-2xl">
            <h2 className="text-xl font-bold text-gray-900 mb-6">{editItem ? 'Duzenle' : 'Yeni Ekle'}</h2>
            {tab === 'stats' ? (
              <div className="space-y-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Rakam</label><input value={statForm.number} onChange={e => setStatForm({ ...statForm, number: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none" placeholder="15+" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Etiket</label><input value={statForm.label} onChange={e => setStatForm({ ...statForm, label: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none" placeholder="Yillik Deneyim" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Sıra</label><input type="number" value={statForm.order} onChange={e => setStatForm({ ...statForm, order: +e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none" /></div>
                <div className="flex gap-3 mt-8">
                  <button onClick={() => setShowForm(false)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50">Iptal</button>
                  <button onClick={saveStat} className="flex-1 px-4 py-2.5 bg-[#D91E26] text-white rounded-xl font-medium hover:bg-[#B2151C]">Kaydet</button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Baslik</label><input value={featureForm.title} onChange={e => setFeatureForm({ ...featureForm, title: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Açiklama</label><textarea value={featureForm.description} onChange={e => setFeatureForm({ ...featureForm, description: e.target.value })} rows={3} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none resize-none" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Sıra</label><input type="number" value={featureForm.order} onChange={e => setFeatureForm({ ...featureForm, order: +e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none" /></div>
                <div className="flex gap-3 mt-8">
                  <button onClick={() => setShowForm(false)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50">Iptal</button>
                  <button onClick={saveFeature} className="flex-1 px-4 py-2.5 bg-[#D91E26] text-white rounded-xl font-medium hover:bg-[#B2151C]">Kaydet</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
