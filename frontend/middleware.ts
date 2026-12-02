import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_ALLOWED_PATHS = new Set(["/", "/robots.txt", "/sitemap.xml", "/manifest.webmanifest", "/icon.png", "/googlec42fa4ace3373ddb.html"]);

const SECTION_REDIRECTS: Record<string, string> = {
  "/galeri": "/#galeri",
  "/referanslar": "/#referanslar",
  "/projeler": "/#projeler",
};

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
    normalizedPath.startsWith("/api") ||
    isStaticAsset;

  if (!isAllowed) {
    return NextResponse.redirect(new URL("/", getPublicOrigin(request)));
  }

  const response = NextResponse.next();
  response.headers.set("x-next-pathname", normalizedPath);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
