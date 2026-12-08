'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { API_BASE, UPLOAD_API, getImageSrc } from '@/lib/api';
import { renderMarkdown } from '@/lib/markdown';
import { slugify } from '@/lib/slug';

interface BlogRow {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  image: string;
  coverAlt: string;
  metaTitle: string;
  metaDescription: string;
  published: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  readingMinutes: number;
  content?: string;
}

interface FormState {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  coverAlt: string;
  metaTitle: string;
  metaDescription: string;
  published: boolean;
  publishedAt: string; // datetime-local
}

const API = `${API_BASE}/blog`;
const COVERS = [
  ['/iskele/cephe-iskelesi-kiralama-corlu.jpg', 'Cephe iskelesi'],
  ['/iskele/kiralik-iskele-santiye-corlu-trakya.jpg', 'Şantiye / vinç'],
  ['/iskele/kalip-alti-iskele-kiralama.jpg', 'Kalıp altı iskele'],
  ['/iskele/flansli-ringlock-iskele-kiralama.jpg', 'Flanşlı (ringlock)'],
  ['/iskele/teleskopik-dikme-kalip-iskelesi.jpg', 'Teleskopik dikme'],
  ['/iskele/mobil-tekerlekli-iskele-kiralama.jpg', 'Mobil iskele'],
  ['/iskele/iskele-kurulum-ekibi-ekipman-kontrol.jpg', 'Kurulum ekibi'],
];

const EMPTY: FormState = {
  title: '', slug: '', excerpt: '', content: '', coverImage: '', coverAlt: '',
  metaTitle: '', metaDescription: '', published: false, publishedAt: '',
};

const toLocalInput = (iso?: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const input = 'w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#D91E26] focus:border-transparent outline-none text-sm';

export default function BlogManagePage() {
  const [items, setItems] = useState<BlogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [slugTouched, setSlugTouched] = useState(false);
  const [preview, setPreview] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const fetchItems = () => {
    fetch(`${API}/admin/all`, { headers })
      .then((r) => r.json())
      .then((d) => {
        setItems(Array.isArray(d) ? d : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };
  useEffect(() => { fetchItems(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const openNew = () => {
    setEditId(null);
    setForm({ ...EMPTY });
    setSlugTouched(false);
    setPreview(false);
    setError('');
    setShowForm(true);
  };

  const openEdit = async (row: BlogRow) => {
    setError('');
    const res = await fetch(`${API}/admin/${row.id}`, { headers });
    const p: BlogRow = await res.json();
    setEditId(p.id);
    setForm({
      title: p.title, slug: p.slug, excerpt: p.excerpt, content: p.content || '',
      coverImage: p.image || '', coverAlt: p.coverAlt || '', metaTitle: p.metaTitle || '',
      metaDescription: p.metaDescription || '', published: p.published, publishedAt: toLocalInput(p.publishedAt),
    });
    setSlugTouched(true);
    setPreview(false);
    setShowForm(true);
  };

  const setTitle = (title: string) =>
    setForm((f) => ({ ...f, title, slug: slugTouched ? f.slug : slugify(title) }));

  const upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch(UPLOAD_API, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd });
      const data = await res.json();
      if (data.url) setForm((f) => ({ ...f, coverImage: data.url }));
      else setError('Görsel yüklenemedi');
    } catch {
      setError('Görsel yüklenemedi');
    }
    setUploading(false);
    e.target.value = '';
  };

  // Markdown araç çubuğu: seçili metni sarar ya da satır başına ekler
  const wrap = (before: string, after = before, placeholder = 'metin') => {
    const ta = textRef.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const sel = value.slice(s, e) || placeholder;
    const next = value.slice(0, s) + before + sel + after + value.slice(e);
    setForm((f) => ({ ...f, content: next }));
    setTimeout(() => { ta.focus(); ta.setSelectionRange(s + before.length, s + before.length + sel.length); }, 0);
  };
  const linePrefix = (prefix: string) => {
    const ta = textRef.current;
    if (!ta) return;
    const { selectionStart: s, value } = ta;
    const lineStart = value.lastIndexOf('\n', s - 1) + 1;
    const next = value.slice(0, lineStart) + prefix + value.slice(lineStart);
    setForm((f) => ({ ...f, content: next }));
    setTimeout(() => ta.focus(), 0);
  };

  const save = async () => {
    setError('');
    if (!form.title.trim()) { setError('Başlık zorunludur'); return; }
    if (!form.content.trim()) { setError('İçerik boş olamaz'); return; }
    setSaving(true);
    const payload = {
      title: form.title,
      slug: form.slug || slugify(form.title),
      excerpt: form.excerpt,
      content: form.content,
      coverImage: form.coverImage,
      coverAlt: form.coverAlt,
      metaTitle: form.metaTitle,
      metaDescription: form.metaDescription,
      published: form.published,
      publishedAt: form.publishedAt ? new Date(form.publishedAt).toISOString() : null,
    };
    try {
      const res = await fetch(editId ? `${API}/${editId}` : API, {
        method: editId ? 'PUT' : 'POST',
        headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.message || 'Kaydedilemedi');
      } else {
        setShowForm(false);
        fetchItems();
      }
    } catch {
      setError('Kaydedilemedi');
    }
    setSaving(false);
  };

  const togglePublish = async (row: BlogRow) => {
    await fetch(`${API}/${row.id}`, { method: 'PUT', headers, body: JSON.stringify({ published: !row.published }) });
    fetchItems();
  };

  const remove = async (row: BlogRow) => {
    if (!confirm(`"${row.title}" yazısını silmek istediğinize emin misiniz?`)) return;
    await fetch(`${API}/${row.id}`, { method: 'DELETE', headers });
    fetchItems();
  };

  const previewHtml = useMemo(() => (preview ? renderMarkdown(form.content).html : ''), [preview, form.content]);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#D91E26]"></div></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Blog Yönetimi</h1>
          <p className="text-gray-500 mt-1">Yazılar yayınlandığında /blog sayfasında, sitemap ve llms.txt içinde otomatik görünür.</p>
        </div>
        <button onClick={openNew} className="bg-[#D91E26] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[#B2151C] transition-colors flex items-center gap-2">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>Yeni Yazı
        </button>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center text-gray-500">Henüz yazı yok. &quot;Yeni Yazı&quot; ile başlayın.</div>
      ) : (
        <div className="space-y-3">
          {items.map((row) => (
            <div key={row.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
              {row.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={getImageSrc(row.image)} alt="" className="w-full sm:w-28 h-20 object-cover rounded-xl bg-gray-100" />
              ) : (
                <div className="w-full sm:w-28 h-20 rounded-xl bg-gray-100" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${row.published ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                    {row.published ? 'Yayında' : 'Taslak'}
                  </span>
                  <span className="text-xs text-gray-400">{row.readingMinutes} dk · /blog/{row.slug}</span>
                </div>
                <h3 className="font-semibold text-gray-900 truncate">{row.title}</h3>
                <p className="text-sm text-gray-500 line-clamp-1">{row.excerpt}</p>
              </div>
              <div className="flex flex-wrap gap-3 text-sm font-medium">
                {row.published && <a href={`/blog/${row.slug}`} target="_blank" rel="noopener noreferrer" className="text-gray-600 hover:text-gray-900">Görüntüle</a>}
                <button onClick={() => togglePublish(row)} className="text-amber-600 hover:text-amber-800">{row.published ? 'Yayından kaldır' : 'Yayınla'}</button>
                <button onClick={() => openEdit(row)} className="text-blue-600 hover:text-blue-800">Düzenle</button>
                <button onClick={() => remove(row)} className="text-red-500 hover:text-red-700">Sil</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 overflow-y-auto p-4">
          <div className="bg-white rounded-2xl p-6 sm:p-8 w-full max-w-4xl mx-auto my-4 shadow-2xl">
            <h2 className="text-xl font-bold text-gray-900 mb-6">{editId ? 'Yazıyı Düzenle' : 'Yeni Yazı'}</h2>
            {error && <div className="mb-4 px-4 py-2.5 rounded-xl bg-red-50 text-red-700 text-sm">{error}</div>}

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Başlık</label>
                <input value={form.title} onChange={(e) => setTitle(e.target.value)} className={input} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Adres (slug)</label>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-400 whitespace-nowrap">/blog/</span>
                  <input value={form.slug} onChange={(e) => { setSlugTouched(true); setForm({ ...form, slug: slugify(e.target.value) }); }} className={input} />
                </div>
                <p className="text-xs text-gray-400 mt-1">Başlıktan otomatik üretilir (Türkçe karakterler dönüştürülür). Yayınlanmış yazının adresini değiştirmek eski bağlantıları bozar.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Özet</label>
                <textarea value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} rows={3} className={`${input} resize-none`} placeholder="Liste sayfasında ve paylaşımlarda görünen kısa özet (boş bırakılırsa içerikten alınır)" />
              </div>

              {/* Kapak */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Kapak görseli</label>
                  <div className="flex gap-2 mb-2">
                    <input ref={fileRef} type="file" accept="image/*" onChange={upload} className="hidden" />
                    <button type="button" onClick={() => fileRef.current?.click()} className="px-4 py-2 border border-gray-200 rounded-xl text-sm hover:bg-gray-50">{uploading ? 'Yükleniyor…' : 'Görsel yükle'}</button>
                    <select value={COVERS.some(([u]) => u === form.coverImage) ? form.coverImage : ''} onChange={(e) => e.target.value && setForm({ ...form, coverImage: e.target.value })} className="px-3 py-2 border border-gray-200 rounded-xl text-sm flex-1" aria-label="Hazır kapak görseli">
                      <option value="">Hazır görsel seç…</option>
                      {COVERS.map(([u, label]) => <option key={u} value={u}>{label}</option>)}
                    </select>
                  </div>
                  <input value={form.coverImage} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} className={input} placeholder="/uploads/... veya https://..." />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Kapak alt metni (SEO)</label>
                  <input value={form.coverAlt} onChange={(e) => setForm({ ...form, coverAlt: e.target.value })} className={input} placeholder="Görselde ne var? Örn: Çorlu'da kurulu cephe iskelesi" />
                  {form.coverImage && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={getImageSrc(form.coverImage)} alt="" className="mt-2 h-24 w-full object-cover rounded-xl bg-gray-100" />
                  )}
                </div>
              </div>

              {/* İçerik */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-sm font-medium text-gray-700">İçerik (Markdown)</label>
                  <button type="button" onClick={() => setPreview(!preview)} className="text-sm text-[#B2151C] font-medium">{preview ? 'Düzenle' : 'Önizleme'}</button>
                </div>
                {!preview && (
                  <div className="flex flex-wrap gap-1.5 mb-2 text-sm">
                    {([
                      ['H2', () => linePrefix('## ')],
                      ['H3', () => linePrefix('### ')],
                      ['Kalın', () => wrap('**')],
                      ['İtalik', () => wrap('*')],
                      ['Liste', () => linePrefix('- ')],
                      ['Numaralı', () => linePrefix('1. ')],
                      ['Alıntı', () => linePrefix('> ')],
                      ['Bağlantı', () => wrap('[', '](/#contact)', 'bağlantı metni')],
                    ] as Array<[string, () => void]>).map(([label, fn]) => (
                      <button key={label} type="button" onClick={fn} className="px-3 py-1 border border-gray-200 rounded-lg hover:bg-gray-50">{label}</button>
                    ))}
                  </div>
                )}
                {preview ? (
                  <div className="blog-content border border-gray-200 rounded-xl p-5 max-h-[480px] overflow-y-auto" dangerouslySetInnerHTML={{ __html: previewHtml }} />
                ) : (
                  <textarea ref={textRef} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} rows={18} className={`${input} font-mono leading-relaxed`} placeholder={'## Başlık\n\nParagraf metni...\n\n- Liste maddesi'} />
                )}
                <p className="text-xs text-gray-400 mt-1">HTML kullanılamaz (güvenlik için temizlenir). Başlıklar için ## ve ###, site içi bağlantılar için [metin](/#contact) kullanın.</p>
              </div>

              {/* SEO */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">SEO başlığı <span className="text-gray-400 font-normal">({form.metaTitle.length}/60)</span></label>
                  <input value={form.metaTitle} onChange={(e) => setForm({ ...form, metaTitle: e.target.value })} className={input} placeholder="Boşsa yazı başlığı kullanılır" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">SEO açıklaması <span className="text-gray-400 font-normal">({form.metaDescription.length}/160)</span></label>
                  <textarea value={form.metaDescription} onChange={(e) => setForm({ ...form, metaDescription: e.target.value })} rows={2} className={`${input} resize-none`} placeholder="Boşsa özet kullanılır" />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Yayın tarihi</label>
                  <input type="datetime-local" value={form.publishedAt} onChange={(e) => setForm({ ...form, publishedAt: e.target.value })} className={input} />
                  <p className="text-xs text-gray-400 mt-1">Boşsa yayınlandığı an kullanılır. İleri bir tarih verirseniz o zamana kadar görünmez.</p>
                </div>
                <label className="flex items-center gap-2 cursor-pointer pb-2">
                  <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} className="w-4 h-4 rounded border-gray-300 text-[#D91E26] focus:ring-[#D91E26]" />
                  <span className="text-sm font-medium text-gray-700">Yayında</span>
                </label>
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button onClick={() => setShowForm(false)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50">İptal</button>
              <button onClick={save} disabled={saving} className="flex-1 px-4 py-2.5 bg-[#D91E26] text-white rounded-xl font-medium hover:bg-[#B2151C] disabled:opacity-60">{saving ? 'Kaydediliyor…' : 'Kaydet'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
