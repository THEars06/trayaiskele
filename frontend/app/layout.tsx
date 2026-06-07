import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import WhatsAppButton from "./components/WhatsAppButton";
import { headers } from "next/headers";
import { createSeoMetadata, organizationJsonLd, siteConfig } from "./seo";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  ...createSeoMetadata({
    title: "Pet Town Veteriner Kliniği | Evcil Hayvanlarınız Emin Ellerde",
    description: "Pet Town Veteriner Kliniği olarak evcil hayvanlarınızın sağlığı ve mutluluğu için profesyonel ve sevgi dolu bakım sunuyoruz.",
    path: "/",
  }),
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  category: "Veteriner Kliniği",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const headersList = await headers();
  const pathname = headersList.get("x-next-pathname") || "";
  const isPanel = pathname.startsWith("/panel");

  return (
    <html lang="tr" className="scroll-smooth">
      <body className={`${poppins.variable} font-sans antialiased`}>
        {!isPanel && <Navbar />}
        <main className={!isPanel ? "min-h-screen pt-20 lg:pt-24" : ""}>
          {children}
        </main>
        {!isPanel && <Footer />}
        {!isPanel && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
          />
        )}
        
        {/* WhatsApp Floating Button — bileşen kendi içinde panel kontrolü yapar */}
        <WhatsAppButton />
      </body>
    </html>
  );
}

