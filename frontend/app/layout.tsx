import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";
import SeoConsoleLogger from "./components/SeoConsoleLogger";
import Script from "next/script";
import { headers } from "next/headers";
import { fetchApi, onlyActive, toContactMap } from "@/lib/server-data";
import { SiteDataProvider } from "@/lib/SiteData";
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


async function fetchSiteData() {
  const [contactRes, servicesRes, faqRes, galleryRes] = await Promise.all([
    fetchApi('/contact-info', 60),
    fetchApi('/services', 60),
    fetchApi('/faq', 60),
    fetchApi('/gallery', 60),
  ]);
  return {
    contact: toContactMap(contactRes),
    services: onlyActive(servicesRes as Array<{ isActive?: boolean }> | null),
    faq: onlyActive(faqRes as Array<{ isActive?: boolean }> | null),
    gallery: onlyActive(galleryRes as Array<{ isActive?: boolean }> | null),
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const { contact } = await fetchSiteData();
  return {
    ...createSeoMetadata({
      title: siteConfig.title,
      description: siteConfig.description,
      path: "/",
      geo: parseGeo(contact.mapEmbed),
    }),
    applicationName: siteConfig.name,
    authors: [{ name: siteConfig.name }],
    creator: siteConfig.name,
    publisher: siteConfig.name,
    category: "İnşaat & İskele Kiralama",
    manifest: "/manifest.webmanifest",
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "48x48" },
        { url: "/favicon-48x48.png", type: "image/png", sizes: "48x48" },
        { url: "/favicon-96x96.png", type: "image/png", sizes: "96x96" },
        { url: "/favicon-192x192.png", type: "image/png", sizes: "192x192" },
        { url: "/icon.png", type: "image/png", sizes: "512x512" },
      ],
      shortcut: "/favicon.ico",
      apple: [{ url: "/apple-icon.png", type: "image/png", sizes: "180x180" }],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const pathname = headersList.get("x-next-pathname") || "";
  const isPanel = pathname.startsWith("/panel");
  const siteData = isPanel ? null : await fetchSiteData();
  const jsonLd = siteData
    ? buildStructuredData({
        phone: siteData.contact.phone,
        email: siteData.contact.email,
        address: siteData.contact.address,
        sameAs: [siteData.contact.instagram, siteData.contact.facebook, siteData.contact.twitter].filter(Boolean),
        hours: siteData.contact,
        geo: parseGeo(siteData.contact.mapEmbed),
        services: siteData.services as never,
        faqs: siteData.faq as never,
        gallery: siteData.gallery as never,
      })
    : null;
  const gaId = process.env.NEXT_PUBLIC_GA_ID;

  return (
    <html lang="tr" className="scroll-smooth">
      <body className={`${poppins.variable} font-sans antialiased bg-white text-[#111317]`}>
        <SiteDataProvider
          value={{
            contact: siteData?.contact,
            services: siteData?.services,
            faq: siteData?.faq,
          }}
        >
          {!isPanel && <Navbar />}
          <main className={!isPanel ? "min-h-screen" : ""}>
            {children}
          </main>
          {!isPanel && <Footer />}
        </SiteDataProvider>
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
