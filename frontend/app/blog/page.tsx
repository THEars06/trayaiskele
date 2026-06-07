'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { API_BASE, getImageSrc } from '@/lib/api';

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content?: string;
  image: string;
  media?: BlogMedia[];
  date: string;
  readTime: string;
  isActive?: boolean;
}

interface BlogMedia {
  url: string;
  type: 'image' | 'video';
}

const fallbackPosts: BlogPost[] = [
  { id: '1', image: '/giphy.gif', title: 'Evcil Hayvanınızın Sağlıklı Kalması İçin 5 İpucu', excerpt: 'Sevimli dostlarınızın sağlıklı ve mutlu bir yaşam sürmesi için bilmeniz gereken önemli noktalar.', date: '15 Aralık 2024', readTime: '5 dk', isActive: true },
  { id: '2', image: '/funny+pug+shopping+gif+meme.gif', title: 'Köpeklerde Doğru Beslenme Alışkanlıkları', excerpt: 'Köpeğinizin yaşına ve ırkına uygun beslenmesi için dikkat etmeniz gereken önemli detaylar.', date: '10 Aralık 2024', readTime: '4 dk', isActive: true },
  { id: '3', image: '/9e12380306c779156912f1b511817a7a.gif', title: 'Kedilerde Tüy Bakımının Önemi', excerpt: 'Kedinizin tüy sağlığı için düzenli bakım rutini oluşturmanın püf noktaları.', date: '5 Aralık 2024', readTime: '3 dk', isActive: true },
];

export default function Bloglar() {
  const [posts, setPosts] = useState<BlogPost[]>(fallbackPosts);
  const isVideoUrl = (src: string) => /\.(mp4|webm|ogg|mov)$/i.test(src || '');
  const getCover = (post: BlogPost): BlogMedia => {
    if (Array.isArray(post.media) && post.media.length > 0) return post.media[0];
    return { url: post.image, type: isVideoUrl(post.image) ? 'video' : 'image' };
  };

  useEffect(() => {
    fetch(`${API_BASE}/blog`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!Array.isArray(data) || data.length === 0) return;
        const active = data.filter((p: BlogPost) => p.isActive !== false);
        setPosts(active.length ? active : data);
      })
      .catch(() => {});
  }, []);

  return (
    <>
      <section className="py-12 sm:py-16 lg:py-20 bg-gradient-to-br from-[#35B5AA]/10 to-white -mt-20 lg:-mt-24 pt-24 sm:pt-28 lg:pt-32">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 bg-[#35B5AA]/10 text-[#35B5AA] font-semibold rounded-full text-xs sm:text-sm mb-3 sm:mb-4">
              BLOG
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4 sm:mb-6">
              Blog & <span className="text-[#35B5AA]">Haberler</span>
            </h1>
            <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
              Evcil dostlarınız için faydalı bilgiler, sağlık önerileri ve güncel haberler.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16 lg:py-20 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
            {posts.map((post) => {
              const cover = getCover(post);
              return (
              <div key={post.id} className="bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 flex flex-col group">
                <div className="relative h-48 sm:h-56 w-full overflow-hidden">
                  {cover.type === 'video' ? (
                    <>
                      <video src={getImageSrc(cover.url)} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" muted playsInline />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                        <span className="w-12 h-12 rounded-full bg-white/90 text-[#35B5AA] flex items-center justify-center shadow-lg">
                          <svg className="w-5 h-5 ml-0.5" fill="currentColor" viewBox="0 0 20 20"><path d="M6.3 3.8A1 1 0 005 4.7v10.6a1 1 0 001.5.9l8.5-5.3a1 1 0 000-1.8L6.5 3.9l-.2-.1z" /></svg>
                        </span>
                      </div>
                    </>
                  ) : (
                    <img src={getImageSrc(cover.url)} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  )}
                  <div className="absolute top-3 sm:top-4 left-3 sm:left-4">
                    <span className="bg-[#35B5AA] text-white text-xs font-semibold px-2.5 sm:px-3 py-1 rounded-full">
                      {post.date}
                    </span>
                  </div>
                </div>

                <div className="p-4 sm:p-6 flex flex-col flex-grow">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-gray-500 mb-3">
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      {post.date || 'Güncel'}
                    </span>
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {post.readTime || '5 dk'}
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 leading-tight group-hover:text-[#35B5AA] transition-colors break-words">
                    {post.title}
                  </h3>

                  <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-4 flex-grow break-words">
                    {post.excerpt}
                  </p>

                  <Link href={`/blog/${post.id}`} className="group/btn inline-flex items-center gap-2 text-[#35B5AA] font-semibold hover:gap-3 transition-all duration-300 text-sm sm:text-base">
                    Devamını Oku
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </Link>
                </div>
              </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
