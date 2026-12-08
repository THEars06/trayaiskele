import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Sayfa bulunamadı | Trakya İskele Metal',
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="min-h-[70vh] flex items-center justify-center bg-[#F8FAFC] pt-28 pb-16 px-4">
      <div className="max-w-xl text-center">
        <p className="text-sm font-semibold tracking-wider text-[#B2151C] uppercase mb-3">404</p>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111317] mb-4">Aradığınız sayfa bulunamadı</h1>
        <p className="text-gray-600 mb-8">
          Adres değişmiş ya da kaldırılmış olabilir. Çorlu ve Trakya&apos;da iskele kiralama hizmetlerimize ana sayfadan ulaşabilirsiniz.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/" className="inline-flex px-6 py-3 rounded-xl bg-[#D91E26] hover:bg-[#B2151C] text-white font-semibold transition-colors">
            Ana sayfaya dön
          </Link>
          <Link href="/#contact" className="inline-flex px-6 py-3 rounded-xl border border-gray-300 text-[#111317] font-semibold hover:bg-white transition-colors">
            Teklif al
          </Link>
        </div>
      </div>
    </section>
  );
}
