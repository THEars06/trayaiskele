"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface User {
  fullName?: string;
}

const HOMEPAGE_MODULES = [
  {
    title: "Teklif & İskele Hesaplamaları",
    desc: "Siteden gelen metraj hesaplamalarını ve teklif taleplerini inceleyin.",
    href: "/panel/quotes",
    badge: "Talepler",
  },
  {
    title: "Ana Sayfa Sırası",
    desc: "Ana sayfadaki bölümlerin sırasını ve görünürlüğünü düzenleyin.",
    href: "/panel/homepage",
    badge: "Düzen",
  },
  {
    title: "Hero Kartları",
    desc: "Üst vitrindeki iskele görsellerini ve başlıklarını güncelleyin.",
    href: "/panel/site/hero",
    badge: "Vitrin",
  },
  {
    title: "Sistemler & Hizmetler",
    desc: "Dış cephe, flanşlı ve kalıp altı iskele sistemlerini yönetin.",
    href: "/panel/site/services",
    badge: "Sistemler",
  },
  {
    title: "Kurumsal / Hakkımızda",
    desc: "Firma metni, kapak görseli, istatistikler ve avantaj maddelerini düzenleyin.",
    href: "/panel/site/about",
    badge: "Kurumsal",
  },
  {
    title: "Sıkça Sorulan Sorular",
    desc: "Kiralama, kurulum ve standartlarla ilgili SSS içeriklerini yönetin.",
    href: "/panel/site/faq",
    badge: "SSS",
  },
  {
    title: "Referans & Yorumlar",
    desc: "Müşteri ve şantiye referans yorumlarını ekleyin veya düzenleyin.",
    href: "/panel/site/testimonials",
    badge: "Referans",
  },
  {
    title: "İletişim & Footer",
    desc: "Telefon, adres, çalışma saatleri, harita ve footer bilgilerini güncelleyin.",
    href: "/panel/site/contact",
    badge: "İletişim",
  },
];

export default function PanelPage() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) setUser(JSON.parse(userData));
  }, []);

  return (
    <div className="p-2 sm:p-4 lg:p-6">
      <div className="max-w-[1360px] mx-auto">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-[#111317] via-[#1B1F27] to-[#D91E26] rounded-3xl p-6 lg:p-8 mb-8 text-white relative overflow-hidden shadow-xl">
          <div className="absolute -top-12 -right-12 w-56 h-56 bg-[#D91E26]/30 rounded-full blur-3xl" />
          <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs sm:text-sm text-gray-300 font-medium mb-1">
                {new Date().toLocaleDateString("tr-TR", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
              <h1 className="text-2xl lg:text-3xl font-bold mb-1.5">
                Hoş geldiniz, {user?.fullName ?? "Yönetici"}
              </h1>
              <p className="text-white/80 text-sm lg:text-base">
                TRAKYA İSKELE METAL ana sayfa yönetim paneli. Değişiklikleriniz anında sitede yayınlanır.
              </p>
            </div>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-2 bg-white text-[#111317] hover:bg-gray-100 font-semibold px-5 py-3 rounded-xl text-sm shadow-md transition-all self-start sm:self-center"
            >
              <span>Ana Sayfayı Aç</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Homepage Management Cards */}
        <div className="mb-4 flex items-center gap-2.5">
          <span className="w-1.5 h-6 bg-[#D91E26] rounded-full" />
          <h2 className="text-lg font-bold text-[#111317]">Ana Sayfa Bölümleri</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {HOMEPAGE_MODULES.map((mod) => (
            <Link
              key={mod.href}
              href={mod.href}
              className="bg-white border border-gray-200/80 rounded-2xl p-6 hover:shadow-lg hover:border-[#D91E26]/40 hover:-translate-y-0.5 transition-all duration-200 group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-lg bg-[#D91E26]/10 text-[#D91E26] text-xs font-semibold">
                    {mod.badge}
                  </span>
                  <svg
                    className="w-5 h-5 text-gray-300 group-hover:text-[#D91E26] group-hover:translate-x-1 transition-all"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
                <h3 className="text-base font-bold text-[#111317] group-hover:text-[#D91E26] transition-colors mb-1.5">
                  {mod.title}
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed">{mod.desc}</p>
              </div>
              <div className="mt-5 pt-3 border-t border-gray-100 text-xs font-semibold text-[#D91E26]">
                Düzenle →
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
