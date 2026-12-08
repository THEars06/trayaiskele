'use client';

import Image from 'next/image';
import Link from 'next/link';
import { getImageSrc } from '@/lib/api';
import { useSiteData } from '@/lib/SiteData';

interface Post {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  image: string;
  coverAlt: string;
  publishedAt: string | null;
  createdAt: string;
  readingMinutes: number;
}

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' });

/** Ana sayfa "Son yazılar" şeridi — yayında yazı yoksa hiç görünmez. */
const RecentPosts = () => {
  const posts = ((useSiteData().posts || []) as Post[]).slice(0, 3);
  if (posts.length === 0) return null;

  return (
    <section id="blog" className="section bg-white" aria-labelledby="blog-baslik">
      <div className="container">
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-14">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#D91E26]/10 text-[#B2151C] font-semibold rounded-full text-xs sm:text-sm tracking-wider uppercase mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D91E26]" />
            BLOG
          </span>
          <h2 id="blog-baslik" className="section-title text-[#111317]">
            İskele Kiralama <span className="text-[#D91E26]">Rehberi</span>
          </h2>
          <p className="section-subtitle">Kiralık iskele, kurulum, güvenlik ve doğru sistem seçimi hakkında son yazılarımız.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 sm:gap-8">
          {posts.map((p) => (
            <article
              key={p.id}
              className="group bg-[#F8FAFC] rounded-2xl border border-gray-200/80 overflow-hidden shadow-sm hover:shadow-xl hover:border-[#D91E26]/30 transition-all duration-300 flex flex-col"
            >
              <Link href={`/blog/${p.slug}`} className="block relative aspect-[16/10] bg-[#111317] overflow-hidden">
                {p.image && (
                  <Image
                    src={getImageSrc(p.image)}
                    alt={p.coverAlt || p.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    quality={65}
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                )}
              </Link>
              <div className="p-6 flex flex-col flex-grow">
                <p className="text-xs text-gray-500 mb-2">
                  {fmt(p.publishedAt || p.createdAt)} · {p.readingMinutes} dk okuma
                </p>
                <h3 className="text-lg font-bold text-[#111317] mb-2 leading-snug">
                  <Link href={`/blog/${p.slug}`} className="hover:text-[#B2151C] transition-colors">
                    {p.title}
                  </Link>
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">{p.excerpt}</p>
              </div>
            </article>
          ))}
        </div>

        <div className="flex justify-center mt-10">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 px-7 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#111317] hover:bg-[#D91E26] rounded-xl shadow-lg transition-all duration-300"
          >
            Tüm yazıları gör <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default RecentPosts;
