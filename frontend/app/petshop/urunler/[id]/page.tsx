'use client';

import { useEffect, useState, use as usePromise } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { API_BASE, getImageSrc } from '@/lib/api';
import { useShowPrices, shouldShowPrice } from '@/lib/useShowPrices';

interface Product {
  id: string;
  name: string;
  description: string;
  sku: string;
  barcode: string;
  price: number;
  stock: number;
  image: string;
  brand: string;
  weight: string;
  petType: string;
  isActive: boolean;
  isFeatured: boolean;
  showPrice?: boolean;
  category?: { id: string; name: string };
  createdAt: string;
}

interface RelatedProduct {
  id: string; name: string; price: number; image: string; brand: string;
  showPrice?: boolean;
  category?: { id: string; name: string };
}

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = usePromise(params);
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<RelatedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const globalShowPrice = useShowPrices();

  useEffect(() => {
    setLoading(true);
    fetch(`${API_BASE}/products/${id}`)
      .then(r => r.ok ? r.json() : null)
      .then((d: Product | null) => {
        setProduct(d);
        if (d?.category?.id) {
          fetch(`${API_BASE}/products?categoryId=${d.category.id}&limit=8&isActive=true`)
            .then(r => r.json())
            .then(rd => {
              const items: RelatedProduct[] = Array.isArray(rd) ? rd : (rd?.items ?? []);
              setRelated(items.filter(p => p.id !== d.id).slice(0, 4));
            }).catch(() => {});
        }
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f9fb] flex items-center justify-center pt-20">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-gray-200 border-t-[#35B5AA]" />
          <p className="text-sm text-gray-400">Ürün yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#f7f9fb] pt-32">
        <div className="container mx-auto px-6 text-center">
          <p className="text-6xl mb-4">😕</p>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Ürün Bulunamadı</h1>
          <p className="text-gray-500 mb-6">Aradığınız ürüne ulaşılamadı.</p>
          <Link href="/petshop/urunler" className="inline-block px-6 py-3 bg-[#35B5AA] text-white font-semibold rounded-xl hover:bg-[#2a9a90] transition-colors">
            Tüm Ürünlere Dön
          </Link>
        </div>
      </div>
    );
  }

  const inStock = product.stock > 0;
  const wpPhone = process.env.NEXT_PUBLIC_WP_PHONE ?? '';

  const handleWhatsAppOrder = () => {
    const showPrice = shouldShowPrice(globalShowPrice, product.showPrice);
    const msg = encodeURIComponent(
      `Merhaba, ${product.name} ürünü hakkında bilgi almak istiyorum.\n\n` +
      `Ürün: ${product.name}\n` +
      `${product.sku ? `SKU: ${product.sku}\n` : ''}` +
      `${product.brand ? `Marka: ${product.brand}\n` : ''}` +
      `Adet: ${qty}\n` +
      (showPrice ? `Toplam: ₺${(Number(product.price) * qty).toFixed(2)}` : `Fiyat için detaylı bilgi rica ediyorum.`)
    );
    const phone = wpPhone || '905555555555';
    window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#f7f9fb] overflow-x-hidden">
      {/* Üst boşluk - navbar için */}
      <div className="pt-20 lg:pt-28" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-12 pb-8 sm:pb-12">

        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-xs text-gray-400 mb-4 sm:mb-6 flex-wrap">
          <Link href="/petshop" className="hover:text-[#35B5AA] transition-colors">Pet Shop</Link>
          <span>›</span>
          <Link href="/petshop/urunler" className="hover:text-[#35B5AA] transition-colors">Tüm Ürünler</Link>
          {product.category && (
            <>
              <span>›</span>
              <Link href={`/petshop/urunler?categoryId=${product.category.id}`} className="hover:text-[#35B5AA] transition-colors truncate max-w-[120px] sm:max-w-none">{product.category.name}</Link>
            </>
          )}
          <span>›</span>
          <span className="text-gray-700 font-medium truncate max-w-[150px] sm:max-w-[200px]">{product.name}</span>
        </div>

        {/* ─── Ana Detay ─── */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">

            {/* Sol — Görsel */}
            <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 min-h-[260px] sm:min-h-[360px] lg:min-h-[600px]">
              {product.image ? (
                <Image src={getImageSrc(product.image)} alt={product.name} fill className="object-contain p-4 sm:p-6 lg:p-8" priority />
              ) : (
                <div className="w-full h-[260px] sm:h-[360px] lg:h-full flex items-center justify-center text-7xl sm:text-9xl text-gray-200">🐾</div>
              )}

              {/* Badges */}
              <div className="absolute top-3 sm:top-5 left-3 sm:left-5 flex flex-col gap-2">
                {product.isFeatured && (
                  <span className="bg-amber-400 text-white text-xs font-bold px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full shadow-md"> Öne Çıkan</span>
                )}
                {!inStock && (
                  <span className="bg-red-500 text-white text-xs font-bold px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full shadow-md">Tükendi</span>
                )}
              </div>
            </div>

            {/* Sağ — Bilgiler */}
            <div className="p-4 sm:p-6 lg:p-10 flex flex-col">
              {product.brand && (
                <span className="text-xs text-[#35B5AA] uppercase tracking-wider font-bold mb-2">{product.brand}</span>
              )}
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-3 leading-tight break-words">{product.name}</h1>

              {product.category && (
                <Link
                  href={`/petshop/urunler?categoryId=${product.category.id}`}
                  className="inline-flex items-center gap-1.5 self-start bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors mb-5"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"/></svg>
                  {product.category.name}
                </Link>
              )}

              {/* Fiyat + Stok */}
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-5 sm:mb-6 pb-5 sm:pb-6 border-b border-gray-100">
                <div>
                  <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1">Fiyat</p>
                  {!shouldShowPrice(globalShowPrice, product.showPrice) ? (
                    <p className="text-lg sm:text-xl font-bold text-[#35B5AA]">Fiyat için iletişime geçin</p>
                  ) : (
                    <p className="text-3xl sm:text-4xl font-bold text-gray-900">
                      ₺{Number(product.price).toFixed(2)}
                    </p>
                  )}
                </div>
                <div className={`sm:text-right ${inStock ? 'text-green-600' : 'text-red-500'}`}>
                  <div className="flex items-center gap-1.5 sm:justify-end">
                    <span className={`w-2 h-2 rounded-full ${inStock ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                    <span className="text-xs sm:text-sm font-semibold">{inStock ? `Stokta (${product.stock} adet)` : 'Tükendi'}</span>
                  </div>
                </div>
              </div>

              {/* Özellikler grid */}
              <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-5 sm:mb-6">
                {product.sku && (
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold mb-1">SKU</p>
                    <p className="text-sm font-semibold text-gray-700 truncate">{product.sku}</p>
                  </div>
                )}
                {product.barcode && (
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold mb-1">Barkod</p>
                    <p className="text-sm font-semibold text-gray-700 truncate">{product.barcode}</p>
                  </div>
                )}
                {product.weight && (
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold mb-1">Ağırlık</p>
                    <p className="text-sm font-semibold text-gray-700 truncate">{product.weight}</p>
                  </div>
                )}
                {product.petType && (
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-[10px] text-gray-400 uppercase tracking-wider font-semibold mb-1">Pet Türü</p>
                    <p className="text-sm font-semibold text-gray-700 truncate">{product.petType}</p>
                  </div>
                )}
              </div>

              {/* Adet seçici */}
              {inStock && (
                <div className="flex flex-wrap items-center gap-3 mb-5">
                  <p className="text-sm font-semibold text-gray-700">Adet:</p>
                  <div className="flex items-center bg-gray-100 rounded-xl">
                    <button
                      onClick={() => setQty(q => Math.max(1, q - 1))}
                      className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-200 rounded-l-xl transition-colors"
                    >−</button>
                    <span className="w-12 text-center font-bold text-gray-800">{qty}</span>
                    <button
                      onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                      className="w-10 h-10 flex items-center justify-center text-gray-600 hover:bg-gray-200 rounded-r-xl transition-colors"
                    >+</button>
                  </div>
                  {shouldShowPrice(globalShowPrice, product.showPrice) && (
                    <span className="text-xs text-gray-400 w-full sm:w-auto">Toplam: <span className="font-bold text-gray-700">₺{(Number(product.price) * qty).toFixed(2)}</span></span>
                  )}
                </div>
              )}

              {/* Aksiyonlar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
                <button
                  onClick={handleWhatsAppOrder}
                  disabled={!inStock}
                  className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1ea951] text-white font-semibold px-5 py-3 rounded-xl transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.946C.16 5.335 5.495 0 12.05 0a11.817 11.817 0 018.413 3.488 11.824 11.824 0 013.48 8.413c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.86 9.86 0 001.51 5.26l-.999 3.648 3.978-1.607zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                  </svg>
                  WhatsApp ile Sipariş Ver
                </button>
                <Link
                  href="/contact"
                  className="flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-700 font-semibold px-5 py-3 rounded-xl transition-colors border border-gray-200"
                >
                  <svg className="w-5 h-5 text-[#35B5AA]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49A1 1 0 0 0 20 4H5.21l-.94-2H1v2h2zm16 16c1.1 0 1.99-.9 1.99-2s-.89-2-1.99-2-2 .9-2 2 .9 2 2 2zM7 21c1.1 0 1.99-.9 1.99-2s-.89-2-1.99-2-2 .9-2 2 .9 2 2 2z"/></svg>
                  Bize Ulaşın
                </Link>
              </div>

              {/* Güvence rozetleri */}
              <div className="grid grid-cols-3 gap-2 mt-5 sm:mt-6 pt-5 sm:pt-6 border-t border-gray-100">
                <div className="text-center">
                  <div className="w-10 h-10 mx-auto mb-1 bg-[#35B5AA]/10 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-[#35B5AA]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
                  </div>
                  <p className="text-[10px] font-semibold text-gray-600">Orijinal Ürün</p>
                </div>
                <div className="text-center">
                  <div className="w-10 h-10 mx-auto mb-1 bg-[#35B5AA]/10 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-[#35B5AA]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                  </div>
                  <p className="text-[10px] font-semibold text-gray-600">Uzman Danışmanlık</p>
                </div>
                <div className="text-center">
                  <div className="w-10 h-10 mx-auto mb-1 bg-[#35B5AA]/10 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-[#35B5AA]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                  </div>
                  <p className="text-[10px] font-semibold text-gray-600">Mağazadan Teslim</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ─── Açıklama ─── */}
        {product.description && (
          <div className="mt-5 sm:mt-6 bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-sm p-5 sm:p-6 lg:p-8">
            <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2">
              <span className="w-1 h-5 bg-[#35B5AA] rounded-full" />
              Ürün Açıklaması
            </h2>
            <div className="text-gray-600 text-sm leading-relaxed whitespace-pre-line break-words">
              {product.description}
            </div>
          </div>
        )}

        {/* ─── Benzer Ürünler ─── */}
        {related.length > 0 && (
          <div className="mt-6 sm:mt-8">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-5 flex items-center gap-2">
              <span className="w-1 h-5 sm:h-6 bg-[#35B5AA] rounded-full" />
              Benzer Ürünler
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {related.map(p => (
                <Link
                  key={p.id}
                  href={`/petshop/urunler/${p.id}`}
                  className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
                >
                  <div className="relative h-32 sm:h-40 lg:h-44 bg-gray-50">
                    {p.image ? (
                      <Image src={getImageSrc(p.image)} alt={p.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-3xl sm:text-4xl text-gray-200">🐾</div>
                    )}
                  </div>
                  <div className="p-2.5 sm:p-3">
                    {p.brand && <p className="text-[10px] text-[#35B5AA] uppercase tracking-wider font-semibold mb-0.5 truncate">{p.brand}</p>}
                    <h3 className="font-semibold text-gray-800 text-xs sm:text-sm line-clamp-2 leading-snug group-hover:text-[#35B5AA] transition-colors break-words">{p.name}</h3>
                    {p.category && <p className="text-[10px] text-gray-400 mt-1 truncate">{p.category.name}</p>}
                    {!shouldShowPrice(globalShowPrice, p.showPrice) ? (
                      <p className="text-xs font-semibold text-[#35B5AA] mt-2">Fiyat için iletişime geçin</p>
                    ) : (
                      <p className="text-sm sm:text-base font-bold text-gray-900 mt-2">₺{Number(p.price).toFixed(2)}</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Geri dön */}
        <button
          onClick={() => router.back()}
          className="mt-8 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#35B5AA] transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
          Geri Dön
        </button>

      </div>
    </div>
  );
}
