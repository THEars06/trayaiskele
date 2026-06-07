'use client';

import { useState, useEffect, useRef } from 'react';
import { API_BASE, UPLOAD_API, getImageSrc } from '@/lib/api';

interface BlogMedia { url: string; type: 'image' | 'video'; }
interface BlogPost { id: string; title: string; excerpt: string; content: string; image: string; media?: BlogMedia[]; date: string; isActive: boolean; }

const API = `${API_BASE}/blog`;

export default function BlogManagePage() {
  const [items, setItems] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState<BlogPost | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<{ title: string; excerpt: string; content: string; image: string; media: BlogMedia[]; date: string; isActive: boolean }>({ title: '', excerpt: '', content: '', image: '', media: [], date: '', isActive: true });
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
  const isVideoUrl = (src: string) => /\.(mp4|webm|ogg|mov)$/i.test(src || '');
  const getMedia = (item: Pick<BlogPost, 'image' | 'media'>): BlogMedia[] => {
    if (Array.isArray(item.media) && item.media.length > 0) return item.media;
    return item.image ? [{ url: item.image, type: isVideoUrl(item.image) ? 'video' : 'image' }] : [];
  };

  const fetchItems = () => {
    fetch(API, { headers })
      .then((r) => r.json())
      .then((d) => {
        setItems(Array.isArray(d) ? d : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };
  useEffect(() => { fetchItems(); }, []);

  const openNew = () => {
    setEditItem(null);
    setForm({ title: '', excerpt: '', content: '', image: '', media: [], date: new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }), isActive: true });
    setShowForm(true);
    setTimeout(() => { if (editorRef.current) editorRef.current.innerHTML = ''; }, 50);
  };

  const openEdit = (item: BlogPost) => {
    setEditItem(item);
    setForm({ title: item.title, excerpt: item.excerpt, content: item.content || '', image: item.image, media: getMedia(item), date: item.date, isActive: item.isActive });
    setShowForm(true);
    setTimeout(() => { if (editorRef.current) editorRef.current.innerHTML = item.content || ''; }, 50);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    const uploaded: BlogMedia[] = [];
    for (const file of files) {
      const fd = new FormData();
      fd.append('file', file);
      try {
        const res = await fetch(UPLOAD_API, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd });
        const data = await res.json();
        if (data.url) uploaded.push({ url: data.url, type: file.type.startsWith('video') || isVideoUrl(data.url) ? 'video' : 'image' });
      } catch { /* ignore individual upload */ }
    }
    setForm(prev => {
      const media = [...prev.media, ...uploaded];
      return { ...prev, media, image: prev.image || media[0]?.url || '' };
    });
    setUploading(false);
    e.target.value = '';
  };

  const removeMedia = (url: string) => {
    setForm(prev => {
      const media = prev.media.filter(item => item.url !== url);
      return { ...prev, media, image: prev.image === url ? media[0]?.url || '' : prev.image };
    });
  };

  const execCmd = (cmd: string, value?: string) => {
    document.execCommand(cmd, false, value);
    editorRef.current?.focus();
  };

  const save = async () => {
    const content = editorRef.current?.innerHTML || form.content;
    const payload = { ...form, content, image: form.image || form.media[0]?.url || '' };
    if (editItem) await fetch(`${API}/${editItem.id}`, { method: 'PUT', headers, body: JSON.stringify(payload) });
    else await fetch(API, { method: 'POST', headers, body: JSON.stringify(payload) });
    setShowForm(false); fetchItems();
  };

  const remove = async (id: string) => { if (!confirm('Silmek istediginize emin misiniz?')) return; await fetch(`${API}/${id}`, { method: 'DELETE', headers }); fetchItems(); };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#35B5AA]"></div></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div><h1 className="text-2xl font-bold text-gray-900">Blog Yonetimi</h1><p className="text-gray-500 mt-1">Blog yazilarini yonetin</p></div>
        <button onClick={openNew} className="bg-[#35B5AA] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[#2a9a90] transition-colors flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>Yeni Yazi
        </button>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map(item => (
          <div key={item.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {getMedia(item)[0] && (
              getMedia(item)[0].type === 'video' ? (
                <video src={getImageSrc(getMedia(item)[0].url)} className="w-full h-40 object-cover" muted />
              ) : (
                <img src={getImageSrc(getMedia(item)[0].url)} alt={item.title} className="w-full h-40 object-cover" />
              )
            )}
            <div className="p-5">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs text-gray-400">{item.date}</span>
                <span className={`ml-auto px-2 py-0.5 rounded-full text-xs font-medium ${item.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{item.isActive ? 'Aktif' : 'Pasif'}</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1 text-sm">{item.title}</h3>
              <p className="text-xs text-gray-500 mb-4 line-clamp-2">{item.excerpt}</p>
              <div className="flex gap-2">
                <button onClick={() => openEdit(item)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">Duzenle</button>
                <button onClick={() => remove(item.id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Sil</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl p-8 w-full max-w-2xl shadow-2xl my-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">{editItem ? 'Yaziyi Duzenle' : 'Yeni Blog Yazisi'}</h2>
            <div className="space-y-4">
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Baslik</label><input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none" /></div>
              <div><label className="block text-sm font-medium text-gray-700 mb-1">Ozet</label><textarea value={form.excerpt} onChange={e => setForm({ ...form, excerpt: e.target.value })} rows={2} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none resize-none" /></div>

              {/* Medya Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Fotoğraf / Video</label>
                <input ref={fileRef} type="file" accept="image/*,video/*" multiple onChange={handleFileUpload} className="hidden" />
                <div onClick={() => fileRef.current?.click()} className="border-2 border-dashed border-gray-200 rounded-xl p-3 cursor-pointer hover:border-[#35B5AA] transition-colors text-center">
                  <div className="py-3">
                    <svg className="w-6 h-6 mx-auto text-gray-300 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    <p className="text-sm text-gray-400">{uploading ? 'Yukleniyor...' : 'Fotoğraf veya video seç'}</p>
                    <p className="text-xs text-gray-400 mt-1">Birden fazla dosya seçebilirsin.</p>
                  </div>
                </div>
                {form.media.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-3">
                    {form.media.map((media) => (
                      <div key={media.url} className="relative group rounded-xl overflow-hidden border border-gray-100 bg-gray-50">
                        {media.type === 'video' ? (
                          <video src={getImageSrc(media.url)} className="w-full aspect-square object-cover" muted />
                        ) : (
                          <img src={getImageSrc(media.url)} alt="Medya" className="w-full aspect-square object-cover" />
                        )}
                        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-black/60 p-1.5 text-[10px] text-white">
                          <button type="button" onClick={() => setForm(prev => ({ ...prev, image: media.url }))} className="hover:underline">{form.image === media.url ? 'Kapak' : 'Kapak yap'}</button>
                          <button type="button" onClick={() => removeMedia(media.url)} className="text-red-200 hover:text-red-100">Sil</button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Icerik - Basit Text Editor */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Icerik</label>
                <div className="border border-gray-200 rounded-xl overflow-hidden">
                  {/* Toolbar */}
                  <div className="flex items-center gap-1 px-3 py-2 bg-gray-50 border-b border-gray-200 flex-wrap">
                    <button type="button" onClick={() => execCmd('bold')} className="p-1.5 rounded hover:bg-gray-200 text-gray-600 font-bold text-sm" title="Kalin">B</button>
                    <button type="button" onClick={() => execCmd('italic')} className="p-1.5 rounded hover:bg-gray-200 text-gray-600 italic text-sm" title="Italik">I</button>
                    <button type="button" onClick={() => execCmd('underline')} className="p-1.5 rounded hover:bg-gray-200 text-gray-600 underline text-sm" title="Alti cizili">U</button>
                    <div className="w-px h-5 bg-gray-300 mx-1"></div>
                    <button type="button" onClick={() => execCmd('formatBlock', 'h2')} className="p-1.5 rounded hover:bg-gray-200 text-gray-600 text-sm font-bold" title="Baslik">H2</button>
                    <button type="button" onClick={() => execCmd('formatBlock', 'h3')} className="p-1.5 rounded hover:bg-gray-200 text-gray-600 text-sm font-bold" title="Alt Baslik">H3</button>
                    <button type="button" onClick={() => execCmd('formatBlock', 'p')} className="p-1.5 rounded hover:bg-gray-200 text-gray-600 text-sm" title="Paragraf">P</button>
                    <div className="w-px h-5 bg-gray-300 mx-1"></div>
                    <button type="button" onClick={() => execCmd('insertUnorderedList')} className="p-1.5 rounded hover:bg-gray-200 text-gray-600 text-sm" title="Liste">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
                    </button>
                    <button type="button" onClick={() => { const url = prompt('Link URL giriniz:'); if (url) execCmd('createLink', url); }} className="p-1.5 rounded hover:bg-gray-200 text-gray-600 text-sm" title="Link">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                    </button>
                  </div>
                  {/* Editor Area */}
                  <div
                    ref={editorRef}
                    contentEditable
                    className="min-h-[200px] px-4 py-3 outline-none text-sm text-gray-800 prose prose-sm max-w-none"
                    onInput={() => setForm(prev => ({ ...prev, content: editorRef.current?.innerHTML || '' }))}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Tarih</label><input value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-transparent outline-none" /></div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={form.isActive} onChange={e => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-[#35B5AA] focus:ring-[#35B5AA]" /><span className="text-sm font-medium text-gray-700">Aktif</span></label>
                </div>
              </div>
            </div>
            <div className="flex gap-3 mt-8">
              <button onClick={() => setShowForm(false)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50">Iptal</button>
              <button onClick={save} disabled={uploading} className="flex-1 px-4 py-2.5 bg-[#35B5AA] text-white rounded-xl font-medium hover:bg-[#2a9a90] disabled:opacity-50">{uploading ? 'Yukleniyor...' : 'Kaydet'}</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
