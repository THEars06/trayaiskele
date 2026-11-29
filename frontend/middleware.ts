import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const PUBLIC_ALLOWED_PATHS = new Set(["/", "/robots.txt", "/sitemap.xml", "/manifest.webmanifest", "/icon.png"]);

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
]);

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;

  const isStaticAsset = /\.[a-zA-Z0-9]+$/.test(normalizedPath);

  if (normalizedPath.startsWith("/panel")) {
    if (!PANEL_ALLOWED_PATHS.has(normalizedPath)) {
      return NextResponse.redirect(new URL("/panel", request.url));
    }
    const response = NextResponse.next();
    response.headers.set("x-next-pathname", normalizedPath);
    return response;
  }

  const isAllowed =
    PUBLIC_ALLOWED_PATHS.has(normalizedPath) ||
    normalizedPath.startsWith("/api") ||
    isStaticAsset;

  if (!isAllowed) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const response = NextResponse.next();
  response.headers.set("x-next-pathname", normalizedPath);
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
