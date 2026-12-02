import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  skipTrailingSlashRedirect: true,
  poweredByHeader: false,
  async headers() {
    return [
      {
        // Yönetim paneli arama motorlarında indekslenmesin
        source: "/panel/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "3000",
        pathname: "/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "3001",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "api.pettowncyprus.com",
        pathname: "/uploads/**",
      },
      {
        protocol: "http",
        hostname: "api.trakyaiskele.com",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "api.trakyaiskele.com",
        pathname: "/uploads/**",
      },
      {
        protocol: "http",
        hostname: "5.222.32.168",
        pathname: "/uploads/**",
      },
    ],
  },
};

export default nextConfig;