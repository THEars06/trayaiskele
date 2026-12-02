'use client';

import { useEffect } from 'react';

interface SeoCheckRow {
  Kontrol: string;
  Durum: string;
  Detay: string;
}

export default function SeoConsoleLogger() {
  useEffect(() => {
    const runAudit = async () => {
      const checks: SeoCheckRow[] = [];
      let score = 0;
      let maxScore = 0;

      const addCheck = (name: string, pass: boolean, detail: string, weight = 10) => {
        maxScore += weight;
        if (pass) score += weight;
        checks.push({
          Kontrol: name,
          Durum: pass ? 'OK' : 'UYARI',
          Detay: detail,
        });
      };

      // 1. Title & Description
      const title = document.title || '';
      const desc = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
      const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
      const robots = document.querySelector('meta[name="robots"]')?.getAttribute('content') || '';
      const keywords = document.querySelector('meta[name="keywords"]')?.getAttribute('content') || '';
      const lang = document.documentElement.getAttribute('lang') || '';

      addCheck('HTML Lang', lang === 'tr', `lang="${lang || 'yok'}"`, 5);
      addCheck('Title Etiketi', title.length >= 25 && title.length <= 75, `${title.length} karakter — "${title}"`, 10);
      addCheck('Meta Description', desc.length >= 100 && desc.length <= 240, `${desc.length} karakter`, 10);
      addCheck('Canonical URL', Boolean(canonical), canonical || 'Eksik', 10);
      addCheck('Meta Robots', robots.includes('index') && robots.includes('follow'), robots || 'Eksik', 5);
      addCheck('Keywords', keywords.split(',').filter(Boolean).length >= 5, `${keywords.split(',').filter(Boolean).length} anahtar kelime`, 5);

      // 2. OpenGraph & Twitter
      const ogTitle = document.querySelector('meta[property="og:title"]')?.getAttribute('content') || '';
      const ogDesc = document.querySelector('meta[property="og:description"]')?.getAttribute('content') || '';
      const ogImage = document.querySelector('meta[property="og:image"]')?.getAttribute('content') || '';
      const twitterCard = document.querySelector('meta[name="twitter:card"]')?.getAttribute('content') || '';

      addCheck('OpenGraph (OG)', Boolean(ogTitle && ogDesc && ogImage), ogImage ? `og:image=${ogImage}` : 'Eksik OG etiketi', 10);
      addCheck('Twitter Card', Boolean(twitterCard), twitterCard || 'Eksik', 5);

      // 3. JSON-LD Structured Data
      const ldScripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]'));
      const schemaTypes: string[] = [];
      const parsedSchemas: unknown[] = [];

      ldScripts.forEach((script) => {
        try {
          const parsed = JSON.parse(script.textContent || '{}');
          parsedSchemas.push(parsed);
          if (Array.isArray(parsed['@graph'])) {
            parsed['@graph'].forEach((node: { '@type'?: string }) => {
              if (node['@type']) schemaTypes.push(node['@type']);
            });
          } else if (parsed['@type']) {
            schemaTypes.push(parsed['@type']);
          }
        } catch {
          // ignore parse error
        }
      });

      addCheck(
        'JSON-LD Schema',
        schemaTypes.length >= 3,
        schemaTypes.length > 0 ? schemaTypes.join(', ') : 'Bulunamadı',
        15,
      );

      // 4. Headings Hierarchy
      const h1s = Array.from(document.querySelectorAll('h1'));
      const h2s = Array.from(document.querySelectorAll('h2'));
      const h3s = Array.from(document.querySelectorAll('h3'));
      addCheck(
        'H1 Başlık Yapısı',
        h1s.length === 1,
        `H1: ${h1s.length}, H2: ${h2s.length}, H3: ${h3s.length}`,
        10,
      );

      // 5. Images alt audit
      const imgs = Array.from(document.querySelectorAll('img'));
      const missingAlt = imgs.filter((img) => !img.getAttribute('alt')?.trim());
      addCheck(
        'Görsel Alt Etiketleri',
        missingAlt.length === 0,
        `${imgs.length} görselden ${imgs.length - missingAlt.length} tanesinde alt var`,
        10,
      );

      // 6. Technical, Favicon & AI (GEO) Endpoints
      const faviconLinks = Array.from(document.querySelectorAll('link[rel*="icon"]')).map((el) => ({
        rel: el.getAttribute('rel'),
        href: el.getAttribute('href'),
        sizes: el.getAttribute('sizes'),
      }));
      addCheck(
        'Favicon (Google SEO)',
        faviconLinks.length > 0,
        faviconLinks.length > 0 ? `${faviconLinks.length} ikon tanımı (${faviconLinks.map((f) => f.href).join(', ')})` : 'Eksik',
        5,
      );

      const endpoints = ['/robots.txt', '/sitemap.xml', '/manifest.webmanifest', '/favicon.ico', '/favicon-48x48.png', '/icon.png', '/llms.txt', '/llms-full.txt'];
      const endpointResults = await Promise.all(
        endpoints.map(async (ep) => {
          try {
            const res = await fetch(ep, { method: 'HEAD' });
            return { endpoint: ep, ok: res.ok, status: res.status };
          } catch {
            return { endpoint: ep, ok: false, status: 0 };
          }
        }),
      );
      const allEndpointsOk = endpointResults.every((r) => r.ok);
      addCheck(
        'Teknik SEO Dosyaları',
        allEndpointsOk,
        endpointResults.map((r) => `${r.endpoint}(${r.status})`).join(' | '),
        5,
      );

      // 7. Performance metrics
      const navEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
      const paintEntries = performance.getEntriesByType('paint');
      const fcp = paintEntries.find((p) => p.name === 'first-contentful-paint');

      const finalScore = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;

      console.groupCollapsed(
        `%c[SEO AUDIT] TRAKYA İSKELE METAL · Skor: ${finalScore}/100`,
        'background:#111317;color:#ffffff;font-weight:700;padding:4px 10px;border-left:4px solid #D91E26;border-radius:4px;',
      );
      console.log('%cSayfa URL:', 'font-weight:bold;color:#D91E26;', window.location.href);
      console.log('%cSEO Özeti (Tablo):', 'font-weight:bold;color:#D91E26;');
      console.table(checks);

      console.log('%cBaşlık Hiyerarşisi:', 'font-weight:bold;color:#D91E26;', {
        h1: h1s.map((el) => el.textContent?.trim()),
        h2: h2s.map((el) => el.textContent?.trim()),
      });

      console.log('%cYapılandırılmış Veri (JSON-LD):', 'font-weight:bold;color:#D91E26;', parsedSchemas);

      console.log('%cOpenGraph & Meta:', 'font-weight:bold;color:#D91E26;', {
        title,
        description: desc,
        canonical,
        robots,
        ogTitle,
        ogDesc,
        ogImage,
        twitterCard,
      });

      console.log('%cTeknik SEO Dosyaları:', 'font-weight:bold;color:#D91E26;', endpointResults);

      if (navEntry || fcp) {
        console.log('%cPerformans (Core Timing):', 'font-weight:bold;color:#D91E26;', {
          domContentLoadedMs: navEntry ? Math.round(navEntry.domContentLoadedEventEnd) : null,
          loadTimeMs: navEntry ? Math.round(navEntry.loadEventEnd) : null,
          firstContentfulPaintMs: fcp ? Math.round(fcp.startTime) : null,
        });
      }

      if (missingAlt.length > 0) {
        console.warn('[SEO UYARI] Alt etiketi eksik görseller:', missingAlt);
      }

      console.groupEnd();
    };

    const timer = window.setTimeout(runAudit, 600);
    return () => window.clearTimeout(timer);
  }, []);

  return null;
}
