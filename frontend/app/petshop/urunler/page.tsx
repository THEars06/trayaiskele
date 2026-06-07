'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { API_BASE, getImageSrc } from '@/lib/api';
import { useShowPrices, shouldShowPrice } from '@/lib/useShowPrices';

interface Category { id: string; name: string; parentId: string | null; children?: Category[] }
interface Brand { id: string; name: string; logo: string }
interface Product {
  id: string; name: string; price: number; stock: number;
  image: string; brand: string; sku: string; barcode: string;
  isActive: boolean; isFeatured: boolean; showPrice?: boolean;
  category?: { id: string; name: string };
}
interface PageResult { items: Product[]; total: number; page: number; totalPages: number }

const PAGE_SIZE = 24;

function buildCategoryTree(cats: Category[]): Category[] {
  const map = new Map(cats.map(c => ({ ...c, children: [] as Category[] })).map(c => [c.id, c]));
  const roots: Category[] = [];
  map.forEach(c => {
    if (c.parentId && map.has(c.parentId)) map.get(c.parentId)!.children!.push(c);
    else roots.push(c);
  });
  return roots;
}

function CategoryTree({ cats, selected, onSelect, depth = 0 }: {
  cats: Category[]; selected: string; onSelect: (id: string) => void; depth?: number;
}) {
  return (
    <>
      {cats.map(cat => (
        <div key={cat.id}>
          <button
            onClick={() => onSelect(selected === cat.id ? '' : cat.id)}
            className={`w-full text-left py-2 pr-3 rounded-lg text-sm transition-colors flex items-center gap-2 ${
              selected === cat.id ? 'bg-[#35B5AA] text-white font-semibold' : 'hover:bg-gray-100 text-gray-700'
            } break-words`}
            style={{ paddingLeft: `${12 + depth * 14}px` }}
          >
            {depth > 0 && <span className={selected === cat.id ? 'text-white/50' : 'text-gray-300'}>└</span>}
            {cat.name}
          </button>
          {cat.children && cat.children.length > 0 && (
            <CategoryTree cats={cat.children} selected={selected} onSelect={onSelect} depth={depth + 1} />
          )}
        </div>
      ))}
    </>
  );
}

export default function UrunlerPage() {
  const router = useRouter();
  const params = useSearchParams();

  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [result, setResult] = useState<PageResult>({ items: [], total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [searchInput, setSearchInput] = useState(params.get('search') ?? '');
  const [search, setSearch] = useState(params.get('search') ?? '');
  const [categoryId, setCategoryId] = useState(params.get('categoryId') ?? '');
  const [brand, setBrand] = useState(params.get('brand') ?? '');
  const [page, setPage] = useState(parseInt(params.get('page') ?? '1'));
  const [mobileSidebar, setMobileSidebar] = useState(false);
  const globalShowPrice = useShowPrices();

  useEffect(() => {
    fetch(`${API_BASE}/product-categories`).then(r => r.json()).then((d: Category[]) => { if (Array.isArray(d)) setCategories(d); }).catch(() => {});
    fetch(`${API_BASE}/brands/active`).then(r => r.json()).then((d: Brand[]) => { if (Array.isArray(d)) setBrands(d); }).catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const q = new URLSearchParams({ isActive: 'true', limit: String(PAGE_SIZE), page: String(page) });
    if (search) q.set('search', search);
    if (categoryId) q.set('categoryId', categoryId);
    if (brand) q.set('brand', brand);
    try {
      const res = await fetch(`${API_BASE}/products?${q}`);
      const data = await res.json();
      setResult(data);
    } catch { setResult({ items: [], total: 0, page: 1, totalPages: 1 }); }
    setLoading(false);
  }, [search, categoryId, brand, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const applyFilter = (newCat?: string, newBrand?: string) => {
    const c = newCat !== undefined ? newCat : categoryId;
    const b = newBrand !== undefined ? newBrand : brand;
    setCategoryId(c); setBrand(b); setPage(1);
    const q = new URLSearchParams();
    if (search) q.set('search', search);
    if (c) q.set('categoryId', c);
    if (b) q.set('brand', b);
    router.replace(`/petshop/urunler?${q}`, { scroll: false });
  };

  const handleSearch = () => { setSearch(searchInput); setPage(1); };
  const clearAll = () => {
    setSearch(''); setSearchInput(''); setCategoryId(''); setBrand(''); setPage(1);
    router.replace('/petshop/urunler', { scroll: false });
  };

  const tree = buildCategoryTree(categories);
  const hasFilters = !!(search || categoryId || brand);

  return (
    <div className="min-h-screen bg-[#f7f9fb] overflow-x-hidden">

      {/* ─── Başlık + Arama ─── */}
      <div className="bg-white border-b border-gray-100">
        <div className="container mx-auto px-4 sm:px-6 lg:px-12 pt-4 sm:pt-5 pb-6 sm:pb-10 lg:pb-12">
          <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-3">
            <Link href="/petshop" className="hover:text-[#35B5AA] transition-colors">Pet Shop</Link>
            <span>›</span>
            <span className="text-gray-700 font-medium">Tüm Ürünler</span>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
              Tüm Ürünler
              {result.total > 0 && <span className="text-sm sm:text-base font-normal text-gray-400 ml-2">{result.total} ürün</span>}
            </h1>
            <div className="flex gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-72 lg:w-80 min-w-0">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"/></svg>
                <input
                  value={searchInput}
                  onChange={e => setSearchInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  placeholder="Ürün ara..."
                  className="w-full pl-10 pr-3 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#35B5AA] focus:border-[#35B5AA] outline-none bg-gray-50"
                />
              </div>
              <button onClick={handleSearch} className="px-3 sm:px-5 py-2.5 bg-[#35B5AA] text-white text-sm font-semibold rounded-xl hover:bg-[#2a9a90] transition-colors flex-shrink-0">Ara</button>
              {/* Mobil filtre toggle */}
              <button onClick={() => setMobileSidebar(o => !o)} className="lg:hidden px-3 py-2.5 border border-gray-200 rounded-xl bg-white hover:bg-gray-50 flex-shrink-0" aria-label="Filtreleri aç/kapat">
                <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h18M7 12h10M10 20h4"/></svg>
              </button>
            </div>
          </div>

          {/* Aktif filtreler */}
          {hasFilters && (
            <div className="flex flex-wrap gap-2 mt-3">
              {search && (
                <span className="inline-flex items-center gap-1 bg-[#35B5AA]/10 text-[#35B5AA] text-xs px-3 py-1.5 rounded-full font-medium">
                  🔍 {search}
                  <button onClick={() => { setSearch(''); setSearchInput(''); setPage(1); }} className="ml-0.5 hover:text-[#2a9a90]">×</button>
                </span>
              )}
              {categoryId && (
                <span className="inline-flex items-center gap-1 bg-[#35B5AA]/10 text-[#35B5AA] text-xs px-3 py-1.5 rounded-full font-medium">
                  Kategori seçili
                  <button onClick={() => applyFilter('')} className="ml-0.5 hover:text-[#2a9a90]">×</button>
                </span>
              )}
              {brand && (
                <span className="inline-flex items-center gap-1 bg-[#35B5AA]/10 text-[#35B5AA] text-xs px-3 py-1.5 rounded-full font-medium">
                  🏷️ {brand}
                  <button onClick={() => applyFilter(undefined, '')} className="ml-0.5 hover:text-[#2a9a90]">×</button>
                </span>
              )}
              <button onClick={clearAll} className="text-xs text-gray-400 hover:text-red-400 transition-colors underline">Tümünü Temizle</button>
            </div>
          )}
        </div>
      </div>

      {/* Header ile içerik arası net boşluk */}
      <div className="h-4 sm:h-6 lg:h-10" />

      {/* ─── İçerik ─── */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-12 pt-2 pb-8">
        <div className="flex flex-col lg:flex-row items-start gap-5 sm:gap-6 lg:gap-8">

          {/* ─── Sidebar ─── */}
          <aside className={`w-full lg:w-64 xl:w-72 flex-shrink-0 ${mobileSidebar ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-2xl border border-gray-100 p-4 sm:p-5 lg:sticky lg:top-24 shadow-sm space-y-5 sm:space-y-6 overflow-x-hidden">

              {/* Kategoriler */}
              <div>
                <h3 className="font-bold text-gray-800 text-sm mb-3 flex items-center gap-2">
                  <svg className="w-4 h-4 text-[#35B5AA]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h10"/></svg>
                  Kategoriler
                </h3>
                <div className="space-y-0.5 max-h-72 overflow-y-auto overflow-x-hidden pr-1">
                  <button
                    onClick={() => applyFilter('')}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${!categoryId ? 'bg-[#35B5AA] text-white' : 'hover:bg-gray-100 text-gray-700'}`}
                  >
                    Tüm Kategoriler
                  </button>
                  <CategoryTree cats={tree} selected={categoryId} onSelect={(id) => applyFilter(id)} />
                </div>
              </div>

              {/* Markalar */}
              {brands.length > 0 && (
                <div>
                  <h3 className="font-bold text-gray-800 text-sm mb-3 flex items-center gap-2">
                    <svg className="w-4 h-4 text-[#35B5AA]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/></svg>
                    Markalar
                  </h3>
                <div className="space-y-0.5 max-h-60 overflow-y-auto overflow-x-hidden pr-1">
                    <button
                      onClick={() => applyFilter(undefined, '')}
                      className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${!brand ? 'bg-[#35B5AA] text-white' : 'hover:bg-gray-100 text-gray-700'}`}
                    >
                      Tüm Markalar
                    </button>
                    {brands.map(b => (
                      <button
                        key={b.id}
                        onClick={() => applyFilter(undefined, b.name)}
                      className={`w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${brand === b.name ? 'bg-[#35B5AA] text-white font-semibold' : 'hover:bg-gray-100 text-gray-700'} break-words`}
                      >
                        {b.logo && (
                          <span className="w-5 h-5 relative flex-shrink-0">
                            <Image src={getImageSrc(b.logo)} alt={b.name} fill className="object-contain rounded" />
                          </span>
                        )}
                        {b.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </aside>

          {/* ─── Ürünler ─── */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className="flex items-center justify-center h-72">
                <div className="flex flex-col items-center gap-3">
                  <div className="animate-spin rounded-full h-10 w-10 border-2 border-gray-200 border-t-[#35B5AA]" />
                  <p className="text-sm text-gray-400">Ürünler yükleniyor...</p>
                </div>
              </div>
            ) : result.items.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 py-24 text-center shadow-sm">
                <p className="text-5xl mb-4">🔍</p>
                <p className="text-gray-600 font-semibold text-lg">Ürün bulunamadı</p>
                <p className="text-gray-400 text-sm mt-1 mb-5">Filtrelerinizi değiştirip tekrar deneyin.</p>
                <button onClick={clearAll} className="px-5 py-2.5 bg-[#35B5AA] text-white text-sm font-semibold rounded-xl hover:bg-[#2a9a90] transition-colors">
                  Filtreleri Temizle
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
                  {result.items.map(p => (
                    <Link key={p.id} href={`/petshop/urunler/${p.id}`} className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group cursor-pointer block">
                      {/* Fotoğraf */}
                      <div className="relative h-36 sm:h-48 lg:h-52 bg-gray-50">
                        {p.image ? (
                          <Image src={getImageSrc(p.image)} alt={p.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-4xl sm:text-5xl text-gray-200">🐾</div>
                        )}
                        {p.isFeatured && (
                          <span className="absolute top-2 sm:top-3 left-2 sm:left-3 bg-[#35B5AA] text-white text-[10px] font-bold px-2 sm:px-2.5 py-1 rounded-full shadow-md"> Öne Çıkan</span>
                        )}
                        {p.stock === 0 && (
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[1px]">
                            <span className="bg-red-500 text-white text-xs sm:text-sm font-bold px-3 sm:px-4 py-1 sm:py-1.5 rounded-xl shadow-lg">Tükendi</span>
                          </div>
                        )}
                      </div>
                      {/* Bilgi */}
                      <div className="p-3 sm:p-4">
                        {p.brand && <p className="text-[10px] sm:text-xs text-[#35B5AA] uppercase tracking-wider font-semibold mb-1 truncate">{p.brand}</p>}
                        <h3 className="font-semibold text-gray-800 text-sm sm:text-base line-clamp-2 leading-snug group-hover:text-[#35B5AA] transition-colors break-words">{p.name}</h3>
                        {p.category && <p className="text-[10px] sm:text-xs text-gray-400 mt-1 sm:mt-1.5 truncate">{p.category.name}</p>}
                        <div className="flex items-center justify-between gap-2 mt-2 sm:mt-3 pt-2 sm:pt-3 border-t border-gray-50 flex-wrap">
                          {!shouldShowPrice(globalShowPrice, p.showPrice) ? (
                            <span className="text-xs sm:text-sm font-semibold text-[#35B5AA]">Fiyat için iletişime geçin</span>
                          ) : (
                            <span className="text-base sm:text-xl font-bold text-gray-900">₺{Number(p.price).toFixed(2)}</span>
                          )}
                          {p.stock > 0
                            ? <span className="text-[10px] sm:text-xs text-green-600 bg-green-50 px-2 py-1 rounded-lg font-semibold">{p.stock} adet</span>
                            : <span className="text-[10px] sm:text-xs text-red-400 font-medium">Tükendi</span>
                          }
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>

                {/* Sayfalama */}
                {result.totalPages > 1 && (
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 mt-6 sm:mt-8 bg-white rounded-2xl border border-gray-100 px-4 sm:px-6 py-3 sm:py-4 shadow-sm">
                    <span className="text-xs sm:text-sm text-gray-500 text-center sm:text-left">
                      <span className="font-semibold text-gray-700">{(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, result.total)}</span> / {result.total} ürün
                    </span>
                    <div className="flex items-center gap-1 flex-wrap justify-center">
                      <button onClick={() => setPage(1)} disabled={page === 1} className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg text-sm disabled:opacity-30 hover:bg-gray-100 flex items-center justify-center">«</button>
                      <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg text-sm disabled:opacity-30 hover:bg-gray-100 flex items-center justify-center">‹</button>
                      {Array.from({ length: Math.min(5, result.totalPages) }, (_, i) => {
                        let p: number;
                        if (result.totalPages <= 5) p = i + 1;
                        else if (page <= 3) p = i + 1;
                        else if (page >= result.totalPages - 2) p = result.totalPages - 4 + i;
                        else p = page - 2 + i;
                        return (
                          <button key={p} onClick={() => setPage(p)}
                            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg text-sm font-medium transition-colors ${p === page ? 'bg-[#35B5AA] text-white' : 'hover:bg-gray-100 text-gray-600'}`}
                          >{p}</button>
                        );
                      })}
                      <button onClick={() => setPage(p => Math.min(result.totalPages, p + 1))} disabled={page === result.totalPages} className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg text-sm disabled:opacity-30 hover:bg-gray-100 flex items-center justify-center">›</button>
                      <button onClick={() => setPage(result.totalPages)} disabled={page === result.totalPages} className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg text-sm disabled:opacity-30 hover:bg-gray-100 flex items-center justify-center">»</button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
