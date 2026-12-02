import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";
import SeoConsoleLogger from "./components/SeoConsoleLogger";
import Script from "next/script";
import { headers } from "next/headers";
import { API_BASE } from "@/lib/api";
import { buildStructuredData, createSeoMetadata, parseGeo, siteConfig } from "./seo";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#111317",
};

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  ...createSeoMetadata({
    title: "TRAKYA İSKELE METAL | Güvenlikli İskele Kiralama & Kalıp Sistemleri",
    description:
      "TRAKYA İSKELE METAL; Tekirdağ, Çorlu, Çerkezköy, Edirne, Kırklareli ve Marmara genelinde TS EN 12810 / 12811 sertifikalı dış cephe iskelesi, flanşlı iskele ve kalıp altı iskele kiralama, kurulum ve mühendislik çözümleri sunar.",
    path: "/",
  }),
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  category: "İnşaat & İskele Kiralama",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: "/favicon-48x48.png", type: "image/png", sizes: "48x48" },
      { url: "/favicon-96x96.png", type: "image/png", sizes: "96x96" },
      { url: "/favicon-192x192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
  },
};

async function fetchJsonLd() {
  try {
    const [contactRes, servicesRes, faqRes] = await Promise.all([
      fetch(`${API_BASE}/contact-info`, { next: { revalidate: 300 } }).then((r) => (r.ok ? r.json() : [])).catch(() => []),
      fetch(`${API_BASE}/services`, { next: { revalidate: 300 } }).then((r) => (r.ok ? r.json() : [])).catch(() => []),
      fetch(`${API_BASE}/faq`, { next: { revalidate: 300 } }).then((r) => (r.ok ? r.json() : [])).catch(() => []),
    ]);

    const map: Record<string, string> = {};
    if (Array.isArray(contactRes)) {
      contactRes.forEach((item: { key: string; value: string }) => {
        if (item.value) map[item.key] = item.value;
      });
    }

    return buildStructuredData({
      phone: map.phone,
      email: map.email,
      address: map.address,
      sameAs: [map.instagram, map.facebook, map.twitter].filter(Boolean),
      hours: map,
      geo: parseGeo(map.mapEmbed),
      services: Array.isArray(servicesRes)
        ? servicesRes.filter((s: { isActive?: boolean }) => s.isActive !== false)
        : undefined,
      faqs: Array.isArray(faqRes)
        ? faqRes.filter((f: { isActive?: boolean }) => f.isActive !== false)
        : undefined,
    });
  } catch {
    return buildStructuredData();
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const pathname = headersList.get("x-next-pathname") || "";
  const isPanel = pathname.startsWith("/panel");
  const jsonLd = isPanel ? null : await fetchJsonLd();
  const gaId = process.env.NEXT_PUBLIC_GA_ID;

  return (
    <html lang="tr" className="scroll-smooth">
      <body className={`${poppins.variable} font-sans antialiased bg-white text-[#111317]`}>
        {!isPanel && <Navbar />}
        <main className={!isPanel ? "min-h-screen" : ""}>
          {children}
        </main>
        {!isPanel && <Footer />}
        {!isPanel && jsonLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
          />
        )}
        {!isPanel && <SeoConsoleLogger />}
        {!isPanel && gaId && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaId}');`}
            </Script>
          </>
        )}

        {/* WhatsApp Floating Button — bileşen kendi içinde panel kontrolü yapar */}
        <WhatsAppButton />
      </body>
    </html>
  );
}
