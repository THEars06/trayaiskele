import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getImageSrc } from '@/lib/api';
import { formatDateTr, getBlogPost, getBlogPosts, getContactMap, postDate, waNumber } from '@/lib/blog';
import { renderMarkdown } from '@/lib/markdown';
import { absoluteUrl, createSeoMetadata, siteConfig } from '../../seo';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

const absImage = (img: string) => {
  const src = getImageSrc(img);
  return src.startsWith('http') ? src : absoluteUrl(src);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) return { title: 'Yazı bulunamadı | Trakya İskele Metal', robots: { index: false, follow: false } };

  const base = createSeoMetadata({
    title: post.metaTitle || post.title,
    description: post.metaDescription || post.excerpt,
    path: `/blog/${post.slug}`,
  });
  const image = post.image ? absImage(post.image) : absoluteUrl(siteConfig.ogImage);
  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      type: 'article',
      publishedTime: postDate(post),
      modifiedTime: post.updatedAt,
      authors: [siteConfig.name],
      images: [{ url: image, alt: post.coverAlt || post.title }],
    },
    twitter: { ...base.twitter, images: [image] },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const [post, all, contact] = await Promise.all([getBlogPost(slug), getBlogPosts(), getContactMap()]);
  if (!post) notFound();

  const { html, headings } = renderMarkdown(post.content);
  const toc = headings.filter((h) => h.level === 2);
  const related = all.filter((p) => p.slug !== post.slug).slice(0, 3);
  const url = absoluteUrl(`/blog/${post.slug}`);
  const image = post.image ? absImage(post.image) : absoluteUrl(siteConfig.ogImage);
  const phone = (contact.phone || '').trim();
  const wa = waNumber(contact.whatsapp || contact.phone);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        headline: post.title,
        description: post.metaDescription || post.excerpt,
        url,
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        image: { '@type': 'ImageObject', url: image, contentUrl: image, caption: post.coverAlt || post.title },
        datePublished: postDate(post),
        dateModified: post.updatedAt,
        inLanguage: 'tr-TR',
        wordCount: post.wordCount,
        articleSection: 'İskele Kiralama',
        author: { '@type': 'Organization', '@id': `${siteConfig.url}/#organization`, name: siteConfig.name, url: `${siteConfig.url}/` },
        publisher: {
          '@type': 'Organization',
          '@id': `${siteConfig.url}/#organization`,
          name: siteConfig.name,
          logo: { '@type': 'ImageObject', url: absoluteUrl(siteConfig.logo), width: 512, height: 512 },
        },
        isPartOf: { '@type': 'Blog', '@id': absoluteUrl('/blog'), name: 'İskele ve Kiralama Rehberi', url: absoluteUrl('/blog') },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: absoluteUrl('/') },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: absoluteUrl('/blog') },
          { '@type': 'ListItem', position: 3, name: post.title, item: url },
        ],
      },
    ],
  };

  return (
    <article className="pt-28 sm:pt-32 pb-16 sm:pb-24 bg-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="container mx-auto px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <nav aria-label="Sayfa yolu" className="text-sm text-gray-500 mb-6">
            <Link href="/" className="hover:text-[#B2151C]">Ana Sayfa</Link>
            <span className="mx-2">/</span>
            <Link href="/blog" className="hover:text-[#B2151C]">Blog</Link>
          </nav>

          <header className="mb-8">
            <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-[#111317] leading-tight mb-4">{post.title}</h1>
            <p className="text-sm text-gray-500">
              <time dateTime={postDate(post)}>{formatDateTr(postDate(post))}</time> · {post.readingMinutes} dk okuma ·{' '}
              {siteConfig.name}
            </p>
          </header>

          {post.image && (
            <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-[#111317] mb-10 shadow-lg">
              <Image
                src={getImageSrc(post.image)}
                alt={post.coverAlt || post.title}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 768px"
                quality={70}
                className="object-cover"
              />
            </div>
          )}

          <p className="text-lg text-gray-700 leading-relaxed mb-8 font-medium">{post.excerpt}</p>

          {toc.length >= 3 && (
            <nav aria-label="İçindekiler" className="bg-[#F8FAFC] border border-gray-200 rounded-2xl p-5 sm:p-6 mb-10">
              <p className="font-bold text-[#111317] mb-3">İçindekiler</p>
              <ol className="list-decimal pl-5 space-y-1.5 text-sm sm:text-base text-gray-700">
                {toc.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`} className="hover:text-[#B2151C] hover:underline">{h.text}</a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <div className="blog-content" dangerouslySetInnerHTML={{ __html: html }} />

          {/* CTA */}
          <aside className="mt-12 bg-[#111317] text-white rounded-2xl p-6 sm:p-8">
            <h2 className="text-xl sm:text-2xl font-bold mb-2">İskele kiralama teklifi alın</h2>
            <p className="text-gray-300 mb-5 text-sm sm:text-base">
              Cephe uzunluğu, çalışma yüksekliği, proje konumu ve tahmini süreyi paylaşın; mühendislik ekibimiz aynı gün içinde metraj ve teklif hazırlasın.{' '}
              <Link href="/#services" className="underline hover:text-white">Hizmetlerimizi inceleyin</Link>.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/#contact" className="inline-flex bg-[#D91E26] hover:bg-[#B2151C] text-white font-semibold px-6 py-3 rounded-xl transition-colors">
                Teklif Al
              </Link>
              {phone && (
                <a href={`tel:${phone.replace(/\s+/g, '')}`} className="inline-flex bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold px-6 py-3 rounded-xl transition-colors">
                  Ara: {phone}
                </a>
              )}
              {wa && (
                <a
                  href={`https://wa.me/${wa}?text=${encodeURIComponent('Merhaba, iskele kiralama hakkında bilgi almak istiyorum.')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex bg-green-600 hover:bg-green-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors"
                >
                  WhatsApp
                </a>
              )}
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section className="max-w-5xl mx-auto mt-16" aria-labelledby="ilgili-yazilar">
            <h2 id="ilgili-yazilar" className="text-2xl font-bold text-[#111317] mb-6">İlgili yazılar</h2>
            <div className="grid sm:grid-cols-3 gap-6">
              {related.map((p) => (
                <Link
                  key={p.id}
                  href={`/blog/${p.slug}`}
                  className="group block bg-[#F8FAFC] border border-gray-200 rounded-2xl overflow-hidden hover:shadow-lg hover:border-[#D91E26]/30 transition-all"
                >
                  <div className="relative aspect-[16/10] bg-[#111317]">
                    {p.image && (
                      <Image
                        src={getImageSrc(p.image)}
                        alt={p.coverAlt || p.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 33vw"
                        quality={65}
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    )}
                  </div>
                  <div className="p-4">
                    <p className="font-semibold text-[#111317] leading-snug group-hover:text-[#B2151C] transition-colors">{p.title}</p>
                  </div>
                </Link>
              ))}
            </div>
            <p className="mt-6 text-center">
              <Link href="/blog" className="text-[#B2151C] font-semibold hover:underline">Tüm yazılar →</Link>
            </p>
          </section>
        )}
      </div>
    </article>
  );
}
