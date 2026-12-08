import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getImageSrc } from '@/lib/api';
import { formatDateTr, getBlogPosts, postDate } from '@/lib/blog';
import { absoluteUrl, createSeoMetadata, siteConfig } from '../seo';

export const dynamic = 'force-dynamic';

const TITLE = 'İskele ve Kiralama Rehberi – Blog';
const DESCRIPTION =
  "İskele kiralama, cephe iskelesi, kalıp altı iskele, flanşlı iskele, güvenlik ve kurulum süreçleri hakkında Çorlu merkezli Trakya İskele Metal'den rehber yazılar.";

export const metadata: Metadata = createSeoMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: '/blog',
});

export default async function BlogIndexPage() {
  const posts = await getBlogPosts();
  if (posts.length === 0) notFound();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': absoluteUrl('/blog') + '#webpage',
        url: absoluteUrl('/blog'),
        name: TITLE,
        description: DESCRIPTION,
        inLanguage: 'tr-TR',
        isPartOf: { '@id': `${siteConfig.url}/#website` },
        about: { '@id': `${siteConfig.url}/#organization` },
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: posts.map((p, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            url: absoluteUrl(`/blog/${p.slug}`),
            name: p.title,
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Ana Sayfa', item: absoluteUrl('/') },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: absoluteUrl('/blog') },
        ],
      },
    ],
  };

  return (
    <section className="pt-28 sm:pt-32 pb-16 sm:pb-24 bg-[#F8FAFC]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="container mx-auto px-4 sm:px-6">
        <nav aria-label="Sayfa yolu" className="text-sm text-gray-500 mb-6">
          <Link href="/" className="hover:text-[#B2151C]">Ana Sayfa</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-700">Blog</span>
        </nav>

        <header className="max-w-3xl mb-10 sm:mb-14">
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#111317] leading-tight mb-4">
            İskele ve <span className="text-[#D91E26]">Kiralama Rehberi</span>
          </h1>
          <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
            Kiralık iskele, cephe iskelesi, kalıp altı iskele ve flanşlı iskele sistemleri; kurulum, söküm ve iş güvenliği
            hakkında bilmeniz gerekenleri Çorlu merkezli ekibimizin hazırladığı yazılarda topladık.
          </p>
        </header>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {posts.map((p, i) => (
            <article
              key={p.id}
              className="group bg-white rounded-2xl border border-gray-200/80 overflow-hidden shadow-sm hover:shadow-xl hover:border-[#D91E26]/30 transition-all duration-300 flex flex-col"
            >
              <Link href={`/blog/${p.slug}`} className="block relative aspect-[16/10] bg-[#111317] overflow-hidden">
                {p.image && (
                  <Image
                    src={getImageSrc(p.image)}
                    alt={p.coverAlt || p.title}
                    fill
                    priority={i < 3}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    quality={70}
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                )}
              </Link>
              <div className="p-6 flex flex-col flex-grow">
                <p className="text-xs text-gray-500 mb-2">
                  <time dateTime={postDate(p)}>{formatDateTr(postDate(p))}</time> · {p.readingMinutes} dk okuma
                </p>
                <h2 className="text-lg font-bold text-[#111317] mb-2.5 leading-snug">
                  <Link href={`/blog/${p.slug}`} className="hover:text-[#B2151C] transition-colors">
                    {p.title}
                  </Link>
                </h2>
                <p className="text-sm text-gray-600 leading-relaxed mb-5 flex-grow">{p.excerpt}</p>
                <Link
                  href={`/blog/${p.slug}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#B2151C] hover:text-[#8f1016] pt-3 border-t border-gray-100"
                >
                  Yazıyı oku <span aria-hidden>→</span>
                </Link>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-14 bg-[#111317] text-white rounded-2xl p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold mb-2">Çorlu ve Trakya&apos;da iskele kiralama teklifi alın</h2>
            <p className="text-gray-300 text-sm sm:text-base">
              Cephe uzunluğu, çalışma yüksekliği, konum ve süreyi paylaşın; mühendislik ekibimiz aynı gün içinde metraj ve teklif hazırlasın.
            </p>
          </div>
          <Link
            href="/#contact"
            className="inline-flex justify-center whitespace-nowrap bg-[#D91E26] hover:bg-[#B2151C] text-white font-semibold px-7 py-3.5 rounded-xl transition-colors"
          >
            Teklif Al
          </Link>
        </div>
      </div>
    </section>
  );
}
