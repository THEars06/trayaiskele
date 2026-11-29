'use client';

import { useState, useEffect, useRef } from 'react';
import { API_BASE, UPLOAD_API, getImageSrc } from '@/lib/api';
import CropModal from '@/app/panel/components/CropModal';

interface ServiceItem {
  id: string;
  title: string;
  description: string;
  image: string;
  order: number;
  isActive: boolean;
}

const API = `${API_BASE}/services`;
const CONTACT_API = `${API_BASE}/contact-info`;
const DEFAULT_CONTENT = {
  title: "İskele & Kalıp Kiralama Sistemlerimiz",
  subtitle: "TRAKYA İSKELE METAL olarak projeleriniz için sertifikalı ve güvenli iskele kiralama çözümleri sunuyoruz.",
};

export default function ServicesManagePage() {
  const [items, setItems] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState<ServiceItem | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', image: '', order: 1, isActive: true });
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const [cropSrc, setCropSrc] = useState('');
  const [showCrop, setShowCrop] = useState(false);
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [savingContent, setSavingContent] = useState(false);
  const [footerServices, setFooterServices] = useState<string[]>([]);
  const [showFooterServices, setShowFooterServices] = useState(true);
  const [savingFooter, setSavingFooter] = useState(false);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const fetchItems = () => {
    Promise.all([
      fetch(API, { headers }).then(r => r.json()).catch(() => []),
      fetch(CONTACT_API, { headers }).then(r => r.json()).catch(() => []),
    ]).then(([servicesData, contactData]) => {
      setItems(Array.isArray(servicesData) ? servicesData : []);
      if (Array.isArray(contactData)) {
        const map: Record<string, string> = {};
        contactData.forEach((item: any) => { map[item.key] = item.value; });
        setContent({
          title: map['services.title'] || DEFAULT_CONTENT.title,
          subtitle: map['services.subtitle'] || DEFAULT_CONTENT.subtitle,
        });
        setShowFooterServices(map['footer.showServices'] !== 'false');
        setFooterServices(map['footer.services'] ? map['footer.services'].split(',').filter(Boolean) : []);
      }
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { fetchItems(); }, []);

  const openNew = () => {
    setEditItem(null);
    setForm({ title: '', description: '', image: '', order: items.length + 1, isActive: true });
    setPreview('');
    setShowForm(true);
  };
  const openEdit = (item: ServiceItem) => {
    setEditItem(item);
    setForm({ title: item.title, description: item.description, image: item.image, order: item.order, isActive: item.isActive });
    setPreview(item.image ? getImageSrc(item.image) : '');
    setShowForm(true);
  };

  const save = async () => {
    if (editItem) await fetch(`${API}/${editItem.id}`, { method: 'PUT', headers, body: JSON.stringify(form) });
    else await fetch(API, { method: 'POST', headers, body: JSON.stringify(form) });
    setShowForm(false); fetchItems();
  };

  const saveContent = async () => {
    setSavingContent(true);
    try {
      await fetch(CONTACT_API, {
        method: 'POST',
        headers,
        body: JSON.stringify([
          { key: 'services.title', value: content.title },
          { key: 'services.subtitle', value: content.subtitle },
        ]),
      });
    } catch { /* ignore */ }
    setSavingContent(false);
  };

  const saveFooter = async () => {
    setSavingFooter(true);
    try {
      await fetch(CONTACT_API, {
        method: 'POST',
        headers,
        body: JSON.stringify([
          { key: 'footer.showServices', value: showFooterServices ? 'true' : 'false' },
          { key: 'footer.services', value: footerServices.join(',') },
        ]),
      });
    } catch { /* ignore */ }
    setSavingFooter(false);
  };

  const toggleFooterService = (id: string) => {
    setFooterServices(prev => prev.includes(id) ? prev.filter(itemId => itemId !== id) : [...prev, id]);
  };

  const remove = async (id: string) => { if (!confirm('Silmek istediginize emin misiniz?')) return; await fetch(`${API}/${id}`, { method: 'DELETE', headers }); fetchItems(); };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#D91E26]"></div></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Hizmetler Yonetimi</h1>
          <p className="text-gray-500 mt-1">Sunulan hizmetleri yonetin</p>
        </div>
        <button onClick={openNew} className="bg-[#D91E26] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[#B2151C] transition-colors flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Yeni Ekle
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Sayfa Basliklari</h2>
            <p className="text-sm text-gray-500">Ana sayfa ve hizmetler sayfasında gorunen metinler</p>
          </div>
          <button onClick={saveContent} disabled={savingContent} className="bg-[#D91E26] text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-[#B2151C] disabled:opacity-60">{savingContent ? 'Kaydediliyor...' : 'Basliklari Kaydet'}</button>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Baslik</label>
            <input value={content.title} onChange={e => setContent(prev => ({ ...prev, title: e.target.value }))} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Alt Baslik</label>
            <input value={content.subtitle} onChange={e => setContent(prev => ({ ...prev, subtitle: e.target.value }))} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Footer Ayarları</h2>
            <p className="text-sm text-gray-500">Footer'da hangi hizmet başlıklarının görüneceğini seçin</p>
          </div>
          <button onClick={saveFooter} disabled={savingFooter} className="bg-[#D91E26] text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-[#B2151C] disabled:opacity-60">{savingFooter ? 'Kaydediliyor...' : 'Footer Ayarlarını Kaydet'}</button>
        </div>

        <div className="flex items-center gap-3 mb-4">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <input type="checkbox" checked={showFooterServices} onChange={e => setShowFooterServices(e.target.checked)} className="w-4 h-4 rounded border-gray-300 text-[#D91E26] focus:ring-[#D91E26]" />
            Footer'da hizmetler listesini göster
          </label>
          <span className="text-xs text-gray-400">Seçilmezse sütun gizlenir</span>
        </div>

        {showFooterServices && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
            {items.map(service => (
              <label key={service.id} className="flex items-start gap-2 p-3 border border-gray-200 rounded-xl hover:border-[#D91E26] transition-colors cursor-pointer">
                <input
                  type="checkbox"
                  checked={footerServices.includes(service.id)}
                  onChange={() => toggleFooterService(service.id)}
                  className="mt-1 w-4 h-4 rounded border-gray-300 text-[#D91E26] focus:ring-[#D91E26]"
                />
                <div>
                  <div className="font-semibold text-gray-900">{service.title}</div>
                  <div className="text-xs text-gray-500">Sıra: {service.order} · {service.isActive ? 'Aktif' : 'Pasif'}</div>
                </div>
              </label>
            ))}
            {items.length === 0 && <div className="text-sm text-gray-500">Henüz hizmet eklenmedi.</div>}
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Sira</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Gorsel</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Baslik</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Aciklama</th>
              <th className="text-left px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Durum</th>
              <th className="text-right px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Islem</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {items.map(item => (
              <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-600">{item.order}</td>
                <td className="px-6 py-4">
                  {item.image ? (
                    <img src={getImageSrc(item.image)} alt={item.title} className="w-12 aspect-square object-cover rounded-lg" />
                  ) : (
                    <div className="w-12 aspect-square rounded-lg bg-gray-100 border border-dashed border-gray-200 flex items-center justify-center text-gray-400 text-xs">Yok</div>
                  )}
                </td>
                <td className="px-6 py-4 font-medium text-gray-900">{item.title}</td>
                <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{item.description}</td>
                <td className="px-6 py-4"><span className={`px-2.5 py-1 rounded-full text-xs font-medium ${item.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{item.isActive ? 'Aktif' : 'Pasif'}</span></td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => openEdit(item)} className="text-blue-600 hover:text-blue-800 mr-3 text-sm font-medium">Duzenle</button>
                  <button onClick={() => remove(item.id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Sil</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-lg shadow-2xl">
            <h2 className="text-xl font-bold text-gray-900 mb-6">{editItem ? 'Hizmeti Duzenle' : 'Yeni Hizmet'}</h2>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Baslik</label><input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Aciklama</label><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none resize-none" /></div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gorsel (1:1)</label>
                <input ref={fileRef} type="file" accept="image/*" onChange={async e => {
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
                }} className="hidden" />
                <div onClick={() => fileRef.current?.click()} className="border-2 border-dashed border-gray-200 rounded-xl p-4 cursor-pointer hover:border-[#D91E26] transition-colors text-center">
                  {preview || form.image ? (
                    <div className="space-y-2">
                      <img src={preview || getImageSrc(form.image)} alt="Gorsel" className="w-40 h-40 mx-auto object-cover rounded-xl" />
                      <p className="text-xs text-gray-400">Degistirmek icin tiklayin</p>
                    </div>
                  ) : (
                    <div className="py-4 text-sm text-gray-400">Gorsel secmek icin tiklayin</div>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Sira</label><input type="number" value={form.order} onChange={e => setForm({ ...form, order: +e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none" /></div>
                <div className="flex items-end"><label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-[#D91E26] focus:ring-[#D91E26]" /><span className="text-sm font-medium text-gray-700">Aktif</span></label></div>
              </div>
            </div>
            <div className="flex gap-3 mt-8">
              <button onClick={() => setShowForm(false)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50">Iptal</button>
              <button onClick={save} disabled={uploading} className="flex-1 px-4 py-2.5 bg-[#D91E26] text-white rounded-xl font-medium hover:bg-[#B2151C] disabled:opacity-60">{uploading ? 'Yukleniyor...' : 'Kaydet'}</button>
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
        }}
        title="Hizmet Gorseli 1:1"
      />
    </div>
  );
}
