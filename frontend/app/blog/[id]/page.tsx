'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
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

export default function BlogDetailPage() {
  const params = useParams<{ id: string }>();
  const postId = params?.id as string;

  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMedia, setSelectedMedia] = useState<BlogMedia | null>(null);
  const isVideoUrl = (src: string) => /\.(mp4|webm|ogg|mov)$/i.test(src || '');

  useEffect(() => {
    if (!postId) return;
    setLoading(true);
    fetch(`${API_BASE}/blog/${postId}`)
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        setPost(data && data.isActive === false ? null : data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [postId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#35B5AA]"></div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gray-50 py-16">
        <div className="container mx-auto px-6 max-w-4xl text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-3">Yazı bulunamadı</h1>
          <p className="text-gray-600 mb-6">Aradığınız blog yazısı yayında değil ya da silinmiş olabilir.</p>
          <Link href="/blog" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#35B5AA] text-white font-semibold hover:bg-[#2a9a90] transition-colors">
            Bloga dön
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
        </div>
      </div>
    );
  }

  const dateText = post.date || 'Güncel';
  const readTime = post.readTime || '5 dk';
  const content = post.content?.trim() || post.excerpt || 'İçerik yakında.';
  const media: BlogMedia[] = Array.isArray(post.media) && post.media.length > 0
    ? post.media
    : post.image
      ? [{ url: post.image, type: (isVideoUrl(post.image) ? 'video' : 'image') as 'image' | 'video' }]
      : [];
  const cover = media[0];
  const gallery = media.slice(1);

  const renderMedia = (item: BlogMedia, className: string) => (
    item.type === 'video' ? (
      <div className="relative w-full h-full">
        <video src={getImageSrc(item.url)} className={className} muted playsInline />
        <div className="absolute inset-0 flex items-center justify-center bg-black/10">
          <span className="w-12 h-12 rounded-full bg-white/90 text-[#35B5AA] flex items-center justify-center shadow-lg">
            <svg className="w-5 h-5 ml-0.5" fill="currentColor" viewBox="0 0 20 20"><path d="M6.3 3.8A1 1 0 005 4.7v10.6a1 1 0 001.5.9l8.5-5.3a1 1 0 000-1.8L6.5 3.9l-.2-.1z" /></svg>
          </span>
        </div>
      </div>
    ) : (
      <img src={getImageSrc(item.url)} alt={post.title} className={className} />
    )
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 sm:py-12 lg:py-16">
      <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
        <div className="mb-6 sm:mb-8 flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm text-gray-500">
          <Link href="/blog" className="hover:text-[#35B5AA]">Blog</Link>
          <span className="text-gray-300">/</span>
          <span className="text-gray-700 break-words min-w-0">{post.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[240px,1fr] gap-6 sm:gap-8 items-start">
          <div className="w-full max-w-xs mx-auto lg:max-w-none lg:mx-0">
            {cover && (
              <button type="button" onClick={() => setSelectedMedia(cover)} className="aspect-square w-full overflow-hidden rounded-2xl border border-gray-200 bg-white block text-left">
                {renderMedia(cover, 'w-full h-full object-cover')}
              </button>
            )}
            {gallery.length > 0 && (
              <div className="mt-4 space-y-4">
                {gallery.map((item) => (
                  <button
                    key={item.url}
                    type="button"
                    onClick={() => setSelectedMedia(item)}
                    className="aspect-square w-full overflow-hidden rounded-2xl border border-gray-200 bg-white block text-left"
                  >
                    {renderMedia(item, 'w-full h-full object-cover')}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 leading-tight break-words">{post.title}</h1>
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-500 mb-5 sm:mb-6">
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {dateText}
              </span>
              <span className="flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {readTime}
              </span>
            </div>
            <article className="bg-white rounded-2xl sm:rounded-3xl border border-gray-100 p-4 sm:p-6 lg:p-8 shadow-sm">
              <div className="prose prose-sm sm:prose-base lg:prose-lg max-w-none text-gray-800 leading-relaxed break-words" style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }} dangerouslySetInnerHTML={{ __html: content }} />
            </article>
          </div>
        </div>
      </div>
      {selectedMedia && (
        <div className="fixed inset-0 z-50 bg-black/80 p-4 flex items-center justify-center" onClick={() => setSelectedMedia(null)}>
          <button type="button" onClick={() => setSelectedMedia(null)} className="absolute right-4 top-4 text-white text-3xl leading-none">×</button>
          <div className="w-full max-w-5xl max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
            {selectedMedia.type === 'video' ? (
              <video src={getImageSrc(selectedMedia.url)} className="w-full max-h-[90vh] rounded-2xl bg-black object-contain" controls autoPlay />
            ) : (
              <img src={getImageSrc(selectedMedia.url)} alt={post.title} className="w-full max-h-[90vh] rounded-2xl object-contain" />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
