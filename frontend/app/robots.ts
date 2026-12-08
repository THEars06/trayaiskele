import type { MetadataRoute } from 'next';
import { siteConfig } from './seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/panel/', '/api/'],
      },
      {
        // Google Görseller: ikonlar, hazır görseller ve yüklenen fotoğraflar taranabilir
        userAgent: ['Googlebot-Image', 'Googlebot'],
        allow: ['/', '/favicon.ico', '/favicon-48x48.png', '/favicon-96x96.png', '/favicon-192x192.png', '/icon.png', '/apple-icon.png', '/iskele/', '/_next/image'],
        disallow: ['/panel/', '/api/'],
      },
      {
        userAgent: [
          'GPTBot',
          'OAI-SearchBot',
          'ChatGPT-User',
          'PerplexityBot',
          'ClaudeBot',
          'anthropic-ai',
          'Google-Extended',
          'Applebot-Extended',
          'Meta-ExternalAgent',
          'CCBot',
        ],
        allow: ['/', '/llms.txt', '/llms-full.txt'],
        disallow: ['/panel/', '/api/'],
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
