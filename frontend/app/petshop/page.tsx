'use client';

import { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { API_BASE, getImageSrc } from '@/lib/api';
import { useHeroItem } from '@/lib/useHeroItem';
import { useShowPrices, shouldShowPrice } from '@/lib/useShowPrices';
import PageHeroMedia from '../components/PageHeroMedia';

interface Category {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
  _count?: { products: number };
  children?: Category[];
}

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  image: string;
  brand: string;
  isFeatured: boolean;
  isActive: boolean;
  showPrice?: boolean;
  category?: { name: string };
}

interface Brand {
  id: string;
  name: string;
  logo: string;
}

const PET_ICONS: Record<string, string> = {
  default: '🐾', köpek: '🐶', kedi: '🐱', kuş: '🦜', balık: '🐠', kemirgen: '🐭',
};

function getPetIcon(name: string) {
  const lower = name.toLowerCase();
  for (const key of Object.keys(PET_ICONS)) {
    if (lower.includes(key)) return PET_ICONS[key];
  }
  return PET_ICONS.default;
}

function CategorySlider({ categories }: { categories: Category[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir === 'right' ? 300 : -300, behavior: 'smooth' });
  };

  if (categories.length === 0) return null;

  return (
    <section id="categories" className="py-10 sm:py-14 lg:py-16 bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between mb-6 sm:mb-8 lg:mb-10 gap-4">
          <div className="min-w-0">
            <span className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 bg-[#35B5AA]/10 text-[#35B5AA] font-semibold rounded-full text-xs sm:text-sm mb-2 sm:mb-3">KATEGORİLER</span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">Ürün <span className="text-[#35B5AA]">Kategorileri</span></h2>
          </div>
          {/* Ok butonları */}
          <div className="hidden sm:flex gap-2 flex-shrink-0">
            <button onClick={() => scroll('left')}
              className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center hover:bg-[#35B5AA] hover:border-[#35B5AA] hover:text-white transition-all text-gray-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7"/></svg>
            </button>
            <button onClick={() => scroll('right')}
              className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center hover:bg-[#35B5AA] hover:border-[#35B5AA] hover:text-white transition-all text-gray-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>
            </button>
          </div>
        </div>

        {/* Slider */}
        <div
          ref={scrollRef}
          className="flex gap-3 sm:gap-4 overflow-x-auto scroll-smooth pb-3 -mx-1 px-1"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/petshop/urunler?categoryId=${cat.id}`}
              className="flex-shrink-0 w-32 sm:w-36 lg:w-40 bg-gray-50 rounded-2xl p-3 sm:p-4 lg:p-5 text-center hover:shadow-lg transition-all duration-300 hover:-translate-y-2 group border border-gray-100 hover:border-[#35B5AA]/40"
            >
              <div className="w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-br from-[#35B5AA] to-[#2a9a90] rounded-xl flex items-center justify-center text-xl sm:text-2xl mb-2 sm:mb-3 mx-auto group-hover:scale-110 transition-transform shadow-sm">
                {getPetIcon(cat.name)}
              </div>
              <h3 className="font-semibold text-gray-800 text-xs sm:text-sm leading-snug line-clamp-2">{cat.name}</h3>
              {cat._count?.products !== undefined && (
                <span className="text-gray-400 text-xs mt-1 block">{cat._count.products} ürün</span>
              )}
            </Link>
          ))}
        </div>

        <div className="text-center mt-6 sm:mt-8">
          <Link href="/petshop/urunler" className="inline-flex items-center gap-2 text-[#35B5AA] font-semibold hover:underline text-sm">
            Tüm Ürünleri Gör
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function Petshop() {
  const { bgImage: heroImage } = useHeroItem('/petshop');
  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const globalShowPrice = useShowPrices();

  useEffect(() => {
    // Kategoriler (sadece root)
    fetch(`${API_BASE}/product-categories`)
      .then(r => r.json())
      .then((data: Category[]) => {
        if (Array.isArray(data)) setCategories(data.filter(c => !c.parentId));
      })
      .catch(() => {});

    // Öne çıkan ürünler
    fetch(`${API_BASE}/products?featured=true&limit=6&isActive=true`)
      .then(r => r.json())
      .then(data => { if (data.items) setFeatured(data.items); })
      .catch(() => {});

    // Markalar
    fetch(`${API_BASE}/brands/active`)
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setBrands(data); })
      .catch(() => {});
  }, []);

  return (
    <>
      {/* ─── Hero ─── */}
      <section className="relative h-[55vh] sm:h-[60vh] min-h-[360px] sm:min-h-[400px] flex items-center overflow-hidden -mt-20 lg:-mt-24 pt-20 lg:pt-24">
        <div className="absolute inset-0">
          <PageHeroMedia src={heroImage} alt="Pet Shop" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent" />
        </div>
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="max-w-2xl">
            <span className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 bg-[#35B5AA]/20 text-[#35B5AA] font-semibold rounded-full text-xs sm:text-sm mb-3 sm:mb-4 backdrop-blur-sm border border-[#35B5AA]/30">PET SHOP</span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 sm:mb-6 leading-tight">
              Evcil Dostlarınız İçin<span className="text-[#35B5AA]"> Her Şey</span>
            </h1>
            <p className="text-base sm:text-lg text-white/80 mb-6 sm:mb-8">Premium mama, aksesuar ve bakım ürünlerinde en geniş ürün yelpazesi.</p>
            <div className="flex flex-wrap gap-3 sm:gap-4">
              <Link href="/petshop/urunler" className="bg-[#35B5AA] text-white px-5 sm:px-8 py-3 sm:py-4 rounded-full font-semibold hover:bg-[#2a9a90] transition-all hover:-translate-y-1 shadow-lg text-sm sm:text-base">
                Tüm Ürünleri Gör
              </Link>
              <a href="#categories" className="bg-white/10 backdrop-blur-sm text-white px-5 sm:px-8 py-3 sm:py-4 rounded-full font-semibold border border-white/30 hover:bg-white/20 transition-all text-sm sm:text-base">
                Kategoriler
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Kategoriler Slider ─── */}
      <CategorySlider categories={categories} />

      {/* ─── Öne Çıkan Ürünler ─── */}
      <section id="products" className="py-10 sm:py-14 lg:py-16 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="flex items-end justify-between mb-8 sm:mb-10 lg:mb-12 gap-4">
            <div className="min-w-0">
              <span className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 bg-[#35B5AA]/10 text-[#35B5AA] font-semibold rounded-full text-xs sm:text-sm mb-2 sm:mb-4">ÖNE ÇIKAN ÜRÜNLER</span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900">Popüler <span className="text-[#35B5AA]">Ürünler</span></h2>
            </div>
            <Link href="/petshop/urunler" className="text-[#35B5AA] font-semibold hover:underline hidden md:block flex-shrink-0">Tümünü Gör →</Link>
          </div>
          {featured.length === 0 ? (
            <div className="text-center text-gray-400 py-10 sm:py-12 bg-white rounded-2xl px-4 text-sm sm:text-base">Öne çıkan ürün bulunamadı. Panelden ürünleri &quot;Öne Çıkan&quot; olarak işaretleyin.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {featured.map((p) => (
                <Link key={p.id} href={`/petshop/urunler/${p.id}`} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 group border border-gray-100 block">
                  <div className="relative h-44 sm:h-52 bg-gradient-to-br from-gray-50 to-gray-100">
                    {p.image ? (
                      <Image src={getImageSrc(p.image)} alt={p.name} fill className="object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-5xl">🐾</div>
                    )}
                    <span className="absolute top-3 left-3 bg-[#35B5AA] text-white text-xs font-bold px-3 py-1 rounded-full">Öne Çıkan</span>
                  </div>
                  <div className="p-4 sm:p-5">
                    {p.brand && <span className="text-gray-400 text-xs font-medium uppercase tracking-wide">{p.brand}</span>}
                    <h3 className="font-bold text-gray-800 text-sm sm:text-base mt-1 mb-3 line-clamp-2 group-hover:text-[#35B5AA] transition-colors break-words">{p.name}</h3>
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      {!shouldShowPrice(globalShowPrice, p.showPrice) ? (
                        <span className="text-sm sm:text-base font-bold text-[#35B5AA]">Fiyat için iletişime geçin</span>
                      ) : (
                        <span className="text-xl sm:text-2xl font-bold text-[#35B5AA]">₺{Number(p.price).toFixed(2)}</span>
                      )}
                      <span className={`text-xs px-2 py-1 rounded-lg font-medium ${p.stock > 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
                        {p.stock > 0 ? `${p.stock} adet` : 'Tükendi'}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
          <div className="text-center mt-6 sm:mt-8 md:hidden">
            <Link href="/petshop/urunler" className="inline-flex items-center gap-2 text-[#35B5AA] font-semibold text-sm">Tümünü Gör →</Link>
          </div>
        </div>
      </section>

      {/* ─── Markalar ─── */}
      {brands.length > 0 && (
        <section className="py-10 sm:py-14 lg:py-16 bg-white">
          <div className="container mx-auto px-4 sm:px-6">
            <div className="text-center mb-8 sm:mb-10">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Çalıştığımız <span className="text-[#35B5AA]">Markalar</span></h2>
            </div>
            <div className="flex flex-wrap justify-center gap-3 sm:gap-4 lg:gap-6 items-center">
              {brands.map((b) => (
                <div key={b.id} className="px-4 sm:px-6 py-3 sm:py-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-[#35B5AA]/40 hover:shadow-md transition-all flex items-center gap-3 min-w-[120px] sm:min-w-[140px] justify-center">
                  {b.logo ? (
                    <Image src={getImageSrc(b.logo)} alt={b.name} width={80} height={40} className="object-contain max-h-8 sm:max-h-10" />
                  ) : (
                    <span className="font-bold text-gray-600 hover:text-[#35B5AA] transition-colors text-xs sm:text-sm">{b.name}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
