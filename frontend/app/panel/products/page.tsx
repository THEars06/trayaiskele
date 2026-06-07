'use client';

import { useState, useEffect, useRef } from 'react';
import { API_BASE, UPLOAD_API, getImageSrc } from '@/lib/api';
import * as XLSX from 'xlsx';

interface Category {
  id: string;
  name: string;
  slug: string;
  parentId?: string | null;
  parent?: { id: string; name: string } | null;
  children?: { id: string; name: string; slug: string; isActive: boolean }[];
  isActive: boolean;
  _count?: { products: number; children: number };
}

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  image: string;
  brand: string;
  sku: string;
  barcode: string;
  weight: string;
  petType: string;
  isActive: boolean;
  isFeatured: boolean;
  showPrice: boolean;
  categoryId: string;
  category?: { id: string; name: string; parentId?: string | null };
}

interface FlatCategory extends Category {
  level: number;
  path: string;
}

const PRODUCTS_API = `${API_BASE}/products`;
const CATEGORIES_API = `${API_BASE}/product-categories`;

export default function ProductsPage() {
  const [tab, setTab] = useState<'products' | 'categories'>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [showProductForm, setShowProductForm] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    name: '', description: '', price: 0, stock: 0, image: '',
    brand: '', sku: '', barcode: '', weight: '', petType: '', categoryId: '',
    isActive: true, isFeatured: false, showPrice: true,
  });

  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editCategory, setEditCategory] = useState<Category | null>(null);
  const [categoryForm, setCategoryForm] = useState({ name: '', parentId: '', isActive: true });

  const [uploading, setUploading] = useState(false);
  const [importingExcel, setImportingExcel] = useState(false);
  const [expandedCategoryIds, setExpandedCategoryIds] = useState<string[]>([]);
  const [preview, setPreview] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const excelRef = useRef<HTMLInputElement>(null);

  // Search + Pagination
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 100;

  // Genel fiyat görünürlük ayarı (tüm site)
  const [globalShowPrice, setGlobalShowPrice] = useState(true);
  const [savingGlobal, setSavingGlobal] = useState(false);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const buildFlatCategoryTree = () => {
    const byParent = new Map<string | null, Category[]>();
    for (const item of categories) {
      const key = item.parentId ?? null;
      if (!byParent.has(key)) byParent.set(key, []);
      byParent.get(key)!.push(item);
    }

    const result: FlatCategory[] = [];
    const walk = (parentId: string | null, level: number, parentPath: string) => {
      const children = byParent.get(parentId) ?? [];
      for (const child of children) {
        const path = parentPath ? `${parentPath} > ${child.name}` : child.name;
        result.push({ ...child, level, path });
        walk(child.id, level + 1, path);
      }
    };
    walk(null, 0, '');
    return result;
  };

  const flatCategories = buildFlatCategoryTree();
  const categoryPathMap = new Map(flatCategories.map((c) => [c.id, c.path]));

  const searchTerm = search.toLowerCase().trim();
  const filteredProducts = searchTerm
    ? products.filter((p) =>
        p.name.toLowerCase().includes(searchTerm) ||
        (p.sku || '').toLowerCase().includes(searchTerm) ||
        (p.barcode || '').toLowerCase().includes(searchTerm)
      )
    : products;
  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const pagedProducts = filteredProducts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const categoriesByParent = new Map<string | null, FlatCategory[]>();
  for (const cat of flatCategories) {
    const key = cat.parentId ?? null;
    if (!categoriesByParent.has(key)) categoriesByParent.set(key, []);
    categoriesByParent.get(key)!.push(cat);
  }

  const toggleCategory = (id: string) => {
    setExpandedCategoryIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const renderCategoryNode = (cat: FlatCategory, depth = 0) => {
    const children = categoriesByParent.get(cat.id) || [];
    const expanded = expandedCategoryIds.includes(cat.id);
    const hasChildren = children.length > 0;

    return (
      <div key={cat.id} className={`border border-gray-100 rounded-xl overflow-hidden ${depth > 0 ? 'ml-4' : ''}`}>
        <div className={`px-4 py-3 flex items-center justify-between gap-3 ${depth === 0 ? 'bg-gray-50' : 'bg-white'}`}>
          <button
            type="button"
            onClick={() => hasChildren && toggleCategory(cat.id)}
            className={`flex items-center gap-3 text-left ${hasChildren ? 'cursor-pointer' : 'cursor-default'}`}
          >
            <span className={`text-xs transition-transform ${expanded ? 'rotate-90' : ''}`}>{hasChildren ? '▶' : '•'}</span>
            <span className={`${depth === 0 ? 'font-semibold text-gray-900' : 'font-medium text-gray-800'}`}>{cat.name}</span>
            <span className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded-md">Ürün: {cat._count?.products || 0}</span>
            <span className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded-md">Alt: {cat._count?.children || 0}</span>
          </button>
          <div className="flex items-center gap-3">
            <span className={`inline-flex px-2 py-1 rounded-lg text-xs font-medium ${cat.isActive ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
              {cat.isActive ? 'Aktif' : 'Pasif'}
            </span>
            <button onClick={() => openEditCategory(cat)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">Düzenle</button>
            <button onClick={() => removeCategory(cat.id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Sil</button>
          </div>
        </div>

        {expanded && hasChildren && (
          <div className="p-3 space-y-2 bg-white">
            {children.map((child) => renderCategoryNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch(`${PRODUCTS_API}?limit=10000`, { headers }),
        fetch(CATEGORIES_API, { headers })
      ]);
      const prodData = await prodRes.json();
      const catData = await catRes.json();
      // findAll artık { items, total } döndürüyor
      const prodList = Array.isArray(prodData) ? prodData : (prodData?.items ?? []);
      setProducts(prodList);
      setCategories(Array.isArray(catData) ? catData : []);
    } catch (e) {
      console.error('Error fetching data', e);
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  // Global fiyat görünürlüğü site-settings'den yükle
  useEffect(() => {
    fetch(`${API_BASE}/site-settings`)
      .then(r => r.ok ? r.json() : [])
      .then((data: { key: string; value: string }[]) => {
        if (Array.isArray(data)) {
          const item = data.find(s => s.key === 'showProductPrices');
          if (item) setGlobalShowPrice(item.value !== 'false');
        }
      })
      .catch(() => {});
  }, []);

  const toggleGlobalPrice = async (checked: boolean) => {
    setSavingGlobal(true);
    setGlobalShowPrice(checked);
    try {
      await fetch(`${API_BASE}/site-settings`, {
        method: 'POST',
        headers,
        body: JSON.stringify([{ key: 'showProductPrices', value: checked ? 'true' : 'false' }]),
      });
    } catch (err) {
      console.error('Ayar kaydedilemedi', err);
      alert('Ayar kaydedilemedi');
      setGlobalShowPrice(!checked);
    }
    setSavingGlobal(false);
  };

  const triggerSearch = () => { setSearch(searchInput); setCurrentPage(1); };

  // Category Actions

  const openNewCategory = () => { setEditCategory(null); setCategoryForm({ name: '', parentId: '', isActive: true }); setShowCategoryForm(true); };
  const openEditCategory = (item: Category) => { setEditCategory(item); setCategoryForm({ name: item.name, parentId: item.parentId || '', isActive: item.isActive }); setShowCategoryForm(true); };
  
  const saveCategory = async () => {
    try {
      const payload = { ...categoryForm, parentId: categoryForm.parentId || null };
      if (editCategory) await fetch(`${CATEGORIES_API}/${editCategory.id}`, { method: 'PATCH', headers, body: JSON.stringify(payload) });
      else await fetch(CATEGORIES_API, { method: 'POST', headers, body: JSON.stringify(payload) });
      setShowCategoryForm(false);
      fetchData();
    } catch { alert('Hata oluştu'); }
  };

  const removeCategory = async (id: string) => {
    if (!confirm('Silmek istediğinize emin misiniz?')) return;
    const res = await fetch(`${CATEGORIES_API}/${id}`, { method: 'DELETE', headers });
    if (!res.ok) {
      const err = await res.json();
      alert(err.message || 'Silinemedi');
    }
    fetchData();
  };

  // Product Actions
  const openNewProduct = () => { 
    setEditProduct(null); 
    const defaultCategoryId = flatCategories[0]?.id || '';
    setProductForm({ name: '', description: '', price: 0, stock: 0, image: '', brand: '', sku: '', barcode: '', weight: '', petType: '', categoryId: defaultCategoryId, isActive: true, isFeatured: false, showPrice: true }); 
    setPreview('');
    setShowProductForm(true); 
  };
  const openEditProduct = (item: Product) => { 
    setEditProduct(item); 
    setProductForm({ name: item.name, description: item.description, price: Number(item.price), stock: item.stock, image: item.image, brand: item.brand, sku: item.sku || '', barcode: item.barcode || '', weight: item.weight, petType: item.petType, categoryId: item.categoryId, isActive: item.isActive, isFeatured: item.isFeatured, showPrice: item.showPrice ?? true }); 
    setPreview(item.image ? getImageSrc(item.image) : '');
    setShowProductForm(true); 
  };

  const saveProduct = async () => {
    if (!productForm.categoryId) return alert('Lütfen kategori seçin');
    // Ensure numbers are properly formatted
    const payload = {
      ...productForm,
      price: Number(productForm.price),
      stock: Number(productForm.stock),
    };
    try {
      if (editProduct) await fetch(`${PRODUCTS_API}/${editProduct.id}`, { method: 'PATCH', headers, body: JSON.stringify(payload) });
      else await fetch(PRODUCTS_API, { method: 'POST', headers, body: JSON.stringify(payload) });
      setShowProductForm(false);
      fetchData();
    } catch { alert('Hata oluştu'); }
  };

  const removeProduct = async (id: string) => {
    if (!confirm('Silmek istediğinize emin misiniz?')) return;
    await fetch(`${PRODUCTS_API}/${id}`, { method: 'DELETE', headers });
    fetchData();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch(UPLOAD_API, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Upload başarısız (${res.status}): ${errText}`);
      }
      const data = await res.json();
      const url = data?.url ?? data?.path;
      if (!url) throw new Error('Backend görsel yolu döndürmedi');
      setProductForm(prev => ({ ...prev, image: url }));
      setPreview(getImageSrc(url));
    } catch (err) {
      console.error('Upload hatası:', err);
      alert(`Görsel yüklenemedi: ${(err as Error).message}`);
    }
    setUploading(false);
  };

  const normalizeBoolean = (value: unknown, defaultValue = true) => {
    if (value === undefined || value === null || value === '') return defaultValue;
    if (typeof value === 'boolean') return value;
    const str = String(value).toLowerCase().trim();
    return ['1', 'true', 'evet', 'yes', 'aktif'].includes(str);
  };

  const pickCell = (row: Record<string, unknown>, keys: string[]) => {
    for (const key of keys) {
      if (row[key] !== undefined && row[key] !== null && String(row[key]).trim() !== '') {
        return row[key];
      }
    }
    return '';
  };

  const handleExcelImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportingExcel(true);
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(firstSheet, { defval: '' });

      const mappedRows = rows.map((row) => {
        // Kategori hiyerarşisi: Grubu → Ara Grubu → Alt Grubu
        const mainGroup = String(pickCell(row, [
          'Grubu', 'Grup', 'group', 'category', 'kategori', 'Kategori',
        ])).trim();
        const midGroup = String(pickCell(row, [
          'Ara Grubu', 'Ara Grup', 'araGrup', 'subCategory', 'altKategori', 'Alt Kategori',
        ])).trim();
        const subGroup = String(pickCell(row, [
          'Alt Grubu', 'Alt Grup', 'altGrup', 'altGrubu',
        ])).trim();

        // Yol önce explicit 'Kategori Yolu' kolonuna bakar, yoksa Grubu > Ara Grubu > Alt Grubu dener
        const autoPath = [mainGroup, midGroup, subGroup].filter(Boolean).join(' > ');
        const categoryPath = String(
          pickCell(row, ['categoryPath', 'kategoriYolu', 'Kategori Yolu']) || autoPath,
        ).trim();

        const name = String(pickCell(row, [
          'Stok Adı', 'Stok Adi', 'StokAdı', 'name', 'urunAdi', 'Ürün Adı',
        ])).trim();

        const rawPrice = pickCell(row, [
          'Satış Fiyatı 1', 'SatisFiyati1', 'price', 'fiyat', 'Fiyat',
        ]);
        const price = Number(rawPrice) || 0;

        const rawStock = pickCell(row, [
          'Kalan Miktar', 'KalanMiktar', 'Miktar', 'stock', 'stok', 'Stok',
        ]);
        const stock = Number(rawStock) || 0;

        const rawBarcode = pickCell(row, [
          'Barkodu', 'Barkod', 'barcode', 'EAN',
        ]);
        const barcode = rawBarcode ? String(rawBarcode).trim() : '';

        return {
          name,
          description: String(
            pickCell(row, ['Açıklama 1', 'Aciklama1', 'description', 'aciklama', 'Açıklama']),
          ).trim(),
          sku: String(pickCell(row, ['Stok Kodu', 'StokKodu', 'sku'])).trim(),
          barcode,
          price,
          stock,
          image: String(pickCell(row, ['image', 'gorsel', 'Görsel'])).trim(),
          brand: String(pickCell(row, ['Marka', 'brand', 'marka'])).trim(),
          weight: String(pickCell(row, ['weight', 'agirlik', 'Ağırlık', 'Beden'])).trim(),
          petType: String(pickCell(row, ['petType', 'petTuru', 'Pet Türü', 'Model'])).trim(),
          categoryName: mainGroup,
          subCategoryName: midGroup,
          altGroupName: subGroup,
          categoryPath,
          isActive: normalizeBoolean(pickCell(row, ['Aktif', 'isActive', 'aktif']), true),
          isFeatured: normalizeBoolean(pickCell(row, ['WEB de Görünsün', 'isFeatured', 'oneCikan']), false),
        };
      }).filter((r) => r.name && r.categoryPath && Number.isFinite(r.price));

      if (mappedRows.length === 0) {
        alert('Excel satırları eşleşmedi. Kolon adlarını kontrol et (ör: Stok Adı, Stok Kodu, Satış Fiyatı 1, Grubu).');
        return;
      }

      const chunkSize = 100;
      let totalCreated = 0;

      for (let i = 0; i < mappedRows.length; i += chunkSize) {
        const chunk = mappedRows.slice(i, i + chunkSize);
        const res = await fetch(`${PRODUCTS_API}/import`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ rows: chunk }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.message || `Excel aktarımı başarısız (parça ${Math.floor(i / chunkSize) + 1})`);
        totalCreated += Number(data.created ?? 0);
      }

      alert(`${totalCreated} ürün içe aktarıldı`);
      fetchData();
    } catch (error) {
      console.error(error);
      alert('Excel dosyası işlenirken hata oluştu');
    } finally {
      setImportingExcel(false);
      if (excelRef.current) excelRef.current.value = '';
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#35B5AA]"></div></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ürün Yönetimi</h1>
          <p className="text-gray-500 mt-1">Ürünlerinizi ve kategorileri yönetin</p>
        </div>
        <div className="flex gap-2">
          {tab === 'products' && (
            <>
              <input ref={excelRef} type="file" accept=".xlsx,.xls" onChange={handleExcelImport} className="hidden" />
              <button
                onClick={() => excelRef.current?.click()}
                disabled={importingExcel}
                className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-emerald-700 disabled:opacity-50 transition-colors"
              >
                {importingExcel ? 'İçe Aktarılıyor...' : 'Excel İçe Aktar'}
              </button>
            </>
          )}
          <button 
            onClick={tab === 'products' ? openNewProduct : openNewCategory} 
            className="bg-[var(--primary)] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[var(--primary-dark)] transition-colors flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Yeni Ekle
          </button>
        </div>
      </div>

      {/* GENEL FİYAT TOGGLE */}
      <div className={`mb-6 rounded-2xl border p-5 flex items-center justify-between gap-4 transition-colors ${
        globalShowPrice ? 'bg-white border-gray-100' : 'bg-amber-50 border-amber-200'
      }`}>
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
            globalShowPrice ? 'bg-[var(--primary)]/10 text-[var(--primary)]' : 'bg-amber-100 text-amber-600'
          }`}>
            {globalShowPrice ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"/></svg>
            )}
          </div>
          <div>
            <h3 className="font-bold text-gray-900">Genel Fiyat Görünürlüğü</h3>
            <p className="text-sm text-gray-500 mt-0.5">
              {globalShowPrice
                ? 'Tüm ürünlerin fiyatları sitede görünüyor.'
                : 'Tüm ürünlerin fiyatları gizli, "Fiyat için iletişime geçin" yazısı çıkıyor.'
              }
            </p>
          </div>
        </div>
        <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
          <input
            type="checkbox"
            checked={globalShowPrice}
            onChange={e => toggleGlobalPrice(e.target.checked)}
            disabled={savingGlobal}
            className="sr-only peer"
          />
          <div className="w-14 h-7 bg-gray-200 peer-focus:ring-2 peer-focus:ring-[var(--primary)]/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-[var(--primary)]" />
          <span className="ml-3 text-sm font-semibold text-gray-700">{globalShowPrice ? 'Açık' : 'Kapalı'}</span>
        </label>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab('products')} className={`px-6 py-2.5 rounded-xl font-medium transition-colors ${tab === 'products' ? 'bg-[var(--primary)] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Ürünler ({filteredProducts.length}{searchTerm ? `/${products.length}` : ''})</button>
        <button onClick={() => setTab('categories')} className={`px-6 py-2.5 rounded-xl font-medium transition-colors ${tab === 'categories' ? 'bg-[var(--primary)] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Kategoriler ({categories.length})</button>
      </div>

      {tab === 'products' ? (
        <div className="space-y-4">
          {/* Arama Barı */}
          <div className="bg-white rounded-2xl border border-gray-100 px-4 py-3 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <div className="relative flex-1">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" /></svg>
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && triggerSearch()}
                placeholder="Ürün adı, SKU veya barkod ile ara..."
                className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none"
              />
            </div>
            <button
              onClick={triggerSearch}
              className="px-5 py-2.5 bg-[var(--primary)] text-white text-sm font-medium rounded-xl hover:bg-[var(--primary-dark)] transition-colors whitespace-nowrap"
            >
              Ara
            </button>
            {search && (
              <button
                onClick={() => { setSearch(''); setSearchInput(''); setCurrentPage(1); }}
                className="px-4 py-2.5 bg-gray-100 text-gray-600 text-sm font-medium rounded-xl hover:bg-gray-200 transition-colors whitespace-nowrap"
              >
                Temizle
              </button>
            )}
            <span className="text-sm text-gray-500 whitespace-nowrap self-center">
              {filteredProducts.length} sonuç · Sayfa {currentPage}/{totalPages}
            </span>
          </div>

          {/* Ürün Tablosu */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 border-b border-gray-100 text-gray-600">
                  <tr>
                    <th className="px-4 py-3 font-medium w-8">#</th>
                    <th className="px-4 py-3 font-medium min-w-[220px]">Ürün Adı</th>
                    <th className="px-4 py-3 font-medium">SKU</th>
                    <th className="px-4 py-3 font-medium">Barkod</th>
                    <th className="px-4 py-3 font-medium">Kategori</th>
                    <th className="px-4 py-3 font-medium">Marka</th>
                    <th className="px-4 py-3 font-medium text-right">Fiyat</th>
                    <th className="px-4 py-3 font-medium text-center">Stok</th>
                    <th className="px-4 py-3 font-medium text-center">Durum</th>
                    <th className="px-4 py-3 font-medium text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {pagedProducts.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-gray-50/60 transition-colors">
                      <td className="px-4 py-3 text-gray-400 text-xs">{(currentPage - 1) * PAGE_SIZE + idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {item.image ? (
                            <img src={getImageSrc(item.image)} alt={item.name} className="w-9 h-9 rounded-lg object-cover flex-shrink-0 border border-gray-100" />
                          ) : (
                            <div className="w-9 h-9 rounded-lg bg-gray-100 flex-shrink-0 flex items-center justify-center text-gray-300 text-xs">—</div>
                          )}
                          <span className="font-medium text-gray-900 line-clamp-2 leading-snug">{item.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-500 font-mono text-xs">{item.sku || '—'}</td>
                      <td className="px-4 py-3 text-gray-500 font-mono text-xs">{item.barcode || '—'}</td>
                      <td className="px-4 py-3 text-gray-600 text-xs max-w-[160px]">
                        <span className="line-clamp-2">{categoryPathMap.get(item.categoryId) || item.category?.name || '—'}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">{item.brand || '—'}</td>
                      <td className="px-4 py-3 text-right font-semibold whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          {item.showPrice === false && (
                            <span title="Sitede gizli" className="text-gray-300">
                              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"/></svg>
                            </span>
                          )}
                          <span className={item.showPrice === false ? 'text-gray-400 line-through' : 'text-[var(--primary)]'}>
                            {Number(item.price) > 0 ? `₺${Number(item.price).toFixed(2)}` : '—'}
                          </span>
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex items-center justify-center min-w-[32px] px-2 py-0.5 rounded-md text-xs font-medium ${item.stock > 0 ? 'bg-blue-50 text-blue-700' : 'bg-gray-100 text-gray-500'}`}>
                          {item.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className={`inline-flex px-2 py-0.5 rounded-md text-xs font-medium ${item.isActive ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
                          {item.isActive ? 'Aktif' : 'Pasif'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <button onClick={() => openEditProduct(item)} className="text-blue-600 hover:text-blue-800 font-medium mr-3 text-xs">Düzenle</button>
                        <button onClick={() => removeProduct(item.id)} className="text-red-500 hover:text-red-700 font-medium text-xs">Sil</button>
                      </td>
                    </tr>
                  ))}
                  {pagedProducts.length === 0 && (
                    <tr>
                      <td colSpan={10} className="px-4 py-12 text-center text-gray-400">
                        {searchTerm ? `"${search}" ile eşleşen ürün bulunamadı.` : 'Henüz ürün bulunmuyor.'}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sayfalama */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between bg-white rounded-2xl border border-gray-100 px-5 py-3">
              <span className="text-sm text-gray-500">
                {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filteredProducts.length)} / {filteredProducts.length} ürün
              </span>
              <div className="flex items-center gap-1">
                <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1} className="px-2 py-1.5 rounded-lg text-sm disabled:opacity-30 hover:bg-gray-100 transition-colors">«</button>
                <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="px-3 py-1.5 rounded-lg text-sm disabled:opacity-30 hover:bg-gray-100 transition-colors">‹ Önceki</button>
                {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
                  let page: number;
                  if (totalPages <= 7) page = i + 1;
                  else if (currentPage <= 4) page = i + 1;
                  else if (currentPage >= totalPages - 3) page = totalPages - 6 + i;
                  else page = currentPage - 3 + i;
                  return (
                    <button key={page} onClick={() => setCurrentPage(page)} className={`w-9 h-9 rounded-lg text-sm transition-colors ${page === currentPage ? 'bg-[var(--primary)] text-white font-semibold' : 'hover:bg-gray-100 text-gray-600'}`}>
                      {page}
                    </button>
                  );
                })}
                <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="px-3 py-1.5 rounded-lg text-sm disabled:opacity-30 hover:bg-gray-100 transition-colors">Sonraki ›</button>
                <button onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages} className="px-2 py-1.5 rounded-lg text-sm disabled:opacity-30 hover:bg-gray-100 transition-colors">»</button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 md:p-6">
          {flatCategories.length === 0 ? (
            <div className="py-8 text-center text-gray-500">Henüz kategori bulunmuyor.</div>
          ) : (
            <div className="space-y-3">{(categoriesByParent.get(null) || []).map((cat) => renderCategoryNode(cat))}</div>
          )}
        </div>
      )}

      {/* Category Form Modal */}
      {showCategoryForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold text-gray-900 mb-6">{editCategory ? 'Kategori Düzenle' : 'Yeni Kategori Ekle'}</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Kategori Adı</label>
                <input value={categoryForm.name} onChange={e => setCategoryForm({ ...categoryForm, name: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" placeholder="Örn: Köpek Maması" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Üst Kategori (Opsiyonel)</label>
                <select value={categoryForm.parentId} onChange={e => setCategoryForm({ ...categoryForm, parentId: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none">
                  <option value="">Ana Kategori</option>
                  {flatCategories.filter((c) => c.id !== editCategory?.id).map(c => (
                    <option key={c.id} value={c.id}>{`${'—'.repeat(c.level)} ${c.name}`.trim()}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="catActive" checked={categoryForm.isActive} onChange={e => setCategoryForm({ ...categoryForm, isActive: e.target.checked })} className="w-4 h-4 text-[var(--primary)] border-gray-300 rounded focus:ring-[var(--primary)]" />
                <label htmlFor="catActive" className="text-sm font-medium text-gray-700">Aktif (Göster)</label>
              </div>
              <div className="flex gap-3 mt-8">
                <button onClick={() => setShowCategoryForm(false)} className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50">İptal</button>
                <button onClick={saveCategory} className="flex-1 px-4 py-2.5 bg-[var(--primary)] text-white rounded-xl font-medium hover:bg-[var(--primary-dark)]">Kaydet</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Product Form Modal */}
      {showProductForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 w-full max-w-6xl shadow-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-gray-900 mb-6">{editProduct ? 'Ürün Düzenle' : 'Yeni Ürün Ekle'}</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Sol Kolon */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ürün Adı *</label>
                  <input value={productForm.name} onChange={e => setProductForm({ ...productForm, name: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" placeholder="Örn: Pro Plan Kuzu Etli" />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Kategori *</label>
                  <select value={productForm.categoryId} onChange={e => setProductForm({ ...productForm, categoryId: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none">
                    <option value="" disabled>Kategori Seçin</option>
                    {flatCategories.map(c => <option key={c.id} value={c.id}>{`${'—'.repeat(c.level)} ${c.name}`.trim()}</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fiyat (₺) *</label>
                    <input type="number" step="0.01" value={productForm.price} onChange={e => setProductForm({ ...productForm, price: Number(e.target.value) || 0 })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Stok *</label>
                    <input type="number" value={productForm.stock} onChange={e => setProductForm({ ...productForm, stock: parseInt(e.target.value) || 0 })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Açıklama</label>
                  <textarea value={productForm.description} onChange={e => setProductForm({ ...productForm, description: e.target.value })} rows={4} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none resize-none" placeholder="Ürün açıklaması..." />
                </div>
              </div>

              {/* Sağ Kolon */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ürün Görseli</label>
                  <input ref={fileRef} type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
                  <div onClick={() => fileRef.current?.click()} className="border-2 border-dashed border-gray-200 rounded-xl p-4 cursor-pointer hover:border-[var(--primary)] transition-colors text-center bg-gray-50 h-40 flex flex-col justify-center items-center">
                    {uploading ? (
                      <span className="text-sm text-gray-500">Yükleniyor...</span>
                    ) : preview ? (
                      <img src={preview} alt="Önizleme" className="h-full object-contain rounded-lg" />
                    ) : (
                      <span className="text-sm text-gray-400">Görsel seçmek için tıklayın</span>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Marka</label>
                    <input value={productForm.brand} onChange={e => setProductForm({ ...productForm, brand: e.target.value })} className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" placeholder="Pro Plan vb." />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Pet Türü</label>
                    <input value={productForm.petType} onChange={e => setProductForm({ ...productForm, petType: e.target.value })} className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" placeholder="Kedi, Köpek vb." />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">SKU (Stok Kodu)</label>
                    <input value={productForm.sku} onChange={e => setProductForm({ ...productForm, sku: e.target.value })} className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" placeholder="Örn: ST02152" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Barkod</label>
                    <input value={productForm.barcode} onChange={e => setProductForm({ ...productForm, barcode: e.target.value })} className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" placeholder="Örn: 8026272606025" />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Ağırlık/Hacim</label>
                  <input value={productForm.weight} onChange={e => setProductForm({ ...productForm, weight: e.target.value })} className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" placeholder="Örn: 1.5 kg" />
                </div>

                <div className="flex flex-wrap gap-4 pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="prodActive" checked={productForm.isActive} onChange={e => setProductForm({ ...productForm, isActive: e.target.checked })} className="w-4 h-4 text-[var(--primary)] border-gray-300 rounded focus:ring-[var(--primary)]" />
                    <label htmlFor="prodActive" className="text-sm font-medium text-gray-700">Aktif</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="prodFeatured" checked={productForm.isFeatured} onChange={e => setProductForm({ ...productForm, isFeatured: e.target.checked })} className="w-4 h-4 text-[var(--primary)] border-gray-300 rounded focus:ring-[var(--primary)]" />
                    <label htmlFor="prodFeatured" className="text-sm font-medium text-gray-700">Öne Çıkan</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="prodShowPrice" checked={productForm.showPrice} onChange={e => setProductForm({ ...productForm, showPrice: e.target.checked })} className="w-4 h-4 text-[var(--primary)] border-gray-300 rounded focus:ring-[var(--primary)]" />
                    <label htmlFor="prodShowPrice" className="text-sm font-medium text-gray-700">Fiyatı Göster</label>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-gray-100">
              <button onClick={() => setShowProductForm(false)} className="px-6 py-2.5 border border-gray-200 rounded-xl text-gray-700 font-medium hover:bg-gray-50">İptal</button>
              <button onClick={saveProduct} disabled={uploading} className="px-6 py-2.5 bg-[var(--primary)] text-white rounded-xl font-medium hover:bg-[var(--primary-dark)] disabled:opacity-50">Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
