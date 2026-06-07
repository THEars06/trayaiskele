'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { API_BASE, getImageSrc } from '@/lib/api';

interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  image: string;
  date: string;
  readTime: string;
  isActive: boolean;
}

const fallbackPosts = [
  { id: '1', image: '/giphy.gif', title: 'Evcil Hayvanınızın Sağlıklı Kalması İçin 5 İpucu', excerpt: 'Sevimli dostlarınızın sağlıklı ve mutlu bir yaşam sürmesi için bilmeniz gereken önemli noktalar.', date: '15 Aralık 2024', readTime: '5 dk', isActive: true },
  { id: '2', image: '/funny+pug+shopping+gif+meme.gif', title: 'Köpeklerde Doğru Beslenme Alışkanlıkları', excerpt: 'Köpeğinizin yaşına ve ırkına uygun beslenmesi için dikkat etmeniz gereken önemli detaylar.', date: '10 Aralık 2024', readTime: '4 dk', isActive: true },
  { id: '3', image: '/9e12380306c779156912f1b511817a7a.gif', title: 'Kedilerde Tüy Bakımının Önemi', excerpt: 'Kedinizin tüy sağlığı için düzenli bakım rutini oluşturmanın püf noktaları.', date: '5 Aralık 2024', readTime: '3 dk', isActive: true },
];

const Blog = () => {
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(fallbackPosts);

  useEffect(() => {
    fetch(`${API_BASE}/blog`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!Array.isArray(data) || data.length === 0) return;
        const active = data.filter((p: BlogPost) => p.isActive !== false);
        setBlogPosts(active.length ? active : data);
      })
      .catch(() => {});
  }, []);
  return (
    <section id="blog" className="py-12 sm:py-16 lg:py-20 bg-gradient-to-b from-gray-50 to-white overflow-hidden">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12 lg:mb-16">
          {/* Title */}
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 sm:mb-6 leading-tight">
            Blog &{' '}
            <span className="relative">
              <span className="relative z-10 text-[#35B5AA]">Haberler</span>
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 12" fill="none">
                <path d="M2 10C50 4 150 4 198 10" stroke="#35B5AA" strokeWidth="4" strokeLinecap="round" strokeOpacity="0.3"/>
              </svg>
            </span>
          </h2>

          <p className="text-base sm:text-lg text-gray-600">
            Evcil dostlarınız için faydalı bilgiler, sağlık önerileri ve güncel haberler.
          </p>
        </div>

        {/* Blog Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8 max-w-7xl mx-auto mb-8 sm:mb-12">
          {blogPosts.map((post) => (
            <div
              key={post.id}
              className="bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 flex flex-col"
            >
              {/* Image */}
              <div className="relative h-48 sm:h-56 lg:h-64 w-full">
               <img src={getImageSrc(post.image)} alt={post.title} className="w-full h-full object-cover" />
              </div>

              {/* Content */}
              <div className="p-4 sm:p-6 flex flex-col flex-grow">
                {/* Meta */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-gray-500 mb-3">
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    {post.date}
                  </span>
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {post.readTime}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 leading-tight break-words">
                  {post.title}
                </h3>

                {/* Excerpt */}
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-4 flex-grow break-words">
                  {post.excerpt}
                </p>

                <Link href={`/blog/${post.id}`} className="group inline-flex items-center gap-2 text-[#35B5AA] font-semibold hover:gap-3 transition-all duration-300 text-sm sm:text-base">
                  Devamını Oku
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* View All Button */}
        <div className="text-center">
          <Link href="/blog" className="inline-flex items-center gap-3 bg-[#35B5AA] text-white px-6 sm:px-8 py-3 sm:py-4 rounded-full font-semibold shadow-lg shadow-[#35B5AA]/25 transition-all duration-300 hover:shadow-xl text-sm sm:text-base">
            Tüm Blogları Gör
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Blog;