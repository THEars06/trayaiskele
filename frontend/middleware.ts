import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_ALLOWED_PATHS = new Set(["/", "/robots.txt", "/sitemap.xml", "/manifest.webmanifest", "/icon.png", "/apple-icon.png", "/llms.txt", "/llms-full.txt", "/googlec42fa4ace3373ddb.html"]);

const SECTION_REDIRECTS: Record<string, string> = {
  "/galeri": "/#galeri",
  "/referanslar": "/#referanslar",
  "/projeler": "/#projeler",
};

const NOT_FOUND_HTML = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,follow"><title>Sayfa bulunamadı | Trakya İskele Metal</title><link rel="icon" href="/favicon-48x48.png" sizes="48x48" type="image/png"><style>body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#F8FAFC;color:#111317;display:flex;min-height:100vh;align-items:center;justify-content:center;text-align:center;padding:24px}main{max-width:520px}p.c{color:#B2151C;font-weight:600;letter-spacing:.1em;margin:0 0 8px}h1{font-size:2rem;margin:0 0 12px}p{color:#4b5563;line-height:1.6}a{display:inline-block;margin:6px;padding:12px 22px;border-radius:12px;font-weight:600;text-decoration:none}a.p{background:#D91E26;color:#fff}a.s{border:1px solid #d1d5db;color:#111317;background:#fff}</style></head><body><main><p class="c">404</p><h1>Aradığınız sayfa bulunamadı</h1><p>Adres değişmiş ya da kaldırılmış olabilir. Çorlu ve Trakya'da iskele kiralama hizmetlerimize ana sayfadan ulaşabilirsiniz.</p><a class="p" href="/">Ana sayfaya dön</a><a class="s" href="/#contact">Teklif al</a></main></body></html>`;

const PANEL_ALLOWED_PATHS = new Set([
  "/panel",
  "/panel/login",
  "/panel/quotes",
  "/panel/homepage",
  "/panel/site/hero",
  "/panel/site/services",
  "/panel/site/about",
  "/panel/site/faq",
  "/panel/site/testimonials",
  "/panel/site/contact",
  "/panel/site/gallery",
  "/panel/site/references",
  "/panel/site/projects",
]);

function getPublicOrigin(request: NextRequest): string {
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") || "http";
  if (host) return `${proto}://${host}`;
  return request.nextUrl.origin;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

  const isStaticAsset = /\.[a-zA-Z0-9]+$/.test(normalizedPath);

  const sectionDest = SECTION_REDIRECTS[normalizedPath];
  if (sectionDest) {
    return NextResponse.redirect(new URL(sectionDest, getPublicOrigin(request)), 301);
  }
  const projeMatch = normalizedPath.match(/^\/projeler\/([^/]+)$/);
  if (projeMatch) {
    const dest = `/?proje=${encodeURIComponent(projeMatch[1])}#projeler`;
    return NextResponse.redirect(new URL(dest, getPublicOrigin(request)), 301);
  }

  if (normalizedPath.startsWith("/panel")) {
    if (!PANEL_ALLOWED_PATHS.has(normalizedPath)) {
      return NextResponse.redirect(new URL("/panel", getPublicOrigin(request)));
    }
    const response = NextResponse.next();
    response.headers.set("x-next-pathname", normalizedPath);
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    return response;
  }

  const isAllowed =
    PUBLIC_ALLOWED_PATHS.has(normalizedPath) ||
    /^\/blog(\/[a-z0-9-]+)?$/.test(normalizedPath) ||
    normalizedPath.startsWith("/api") ||
    isStaticAsset;

  if (!isAllowed) {
    // Gerçek 404: bilinmeyen adresler ana sayfaya yönlendirilmez (soft-404 olmaz).
    return new NextResponse(NOT_FOUND_HTML, {
      status: 404,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "X-Robots-Tag": "noindex",
        "Cache-Control": "no-store",
      },
    });
  }

  const response = NextResponse.next();
  response.headers.set("x-next-pathname", normalizedPath);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
