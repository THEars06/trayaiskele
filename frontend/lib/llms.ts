import { absoluteUrl, SERVICE_AREAS, siteConfig } from '@/app/seo';
import { cleanText } from './api';
import { fetchApi, onlyActive, toContactMap } from './server-data';

type Svc = { title: string; description?: string; isActive?: boolean };
type Faq = { question: string; answer: string; isActive?: boolean };
type Post = { slug: string; title: string; excerpt: string; content?: string };

const DAYS: Array<[string, string]> = [
  ['mondayHours', 'Pazartesi'],
  ['tuesdayHours', 'Salı'],
  ['wednesdayHours', 'Çarşamba'],
  ['thursdayHours', 'Perşembe'],
  ['fridayHours', 'Cuma'],
  ['saturdayHours', 'Cumartesi'],
  ['sundayHours', 'Pazar'],
];

async function load() {
  const [contactRes, servicesRes, faqRes, postsRes] = await Promise.all([
    fetchApi('/contact-info', 60),
    fetchApi('/services', 60),
    fetchApi('/faq', 60),
    fetchApi('/blog', 60),
  ]);
  return {
    posts: (Array.isArray(postsRes) ? postsRes : []) as Post[],
    c: toContactMap(contactRes),
    services: onlyActive(servicesRes as Svc[] | null),
    faqs: onlyActive(faqRes as Faq[] | null),
  };
}

function contactLines(c: Record<string, string>) {
  const lines: string[] = [];
  if (c.address) lines.push(`- Adres: ${cleanText(c.address)}`);
  if (c.phone) lines.push(`- Telefon: ${cleanText(c.phone)}`);
  if (c.email) lines.push(`- E-posta: ${cleanText(c.email)}`);
  const hours = DAYS.map(([k, d]) => (c[k] ? `${d}: ${cleanText(c[k])}` : '')).filter(Boolean);
  if (hours.length) lines.push(`- Çalışma saatleri: ${hours.join('; ')}`);
  return lines;
}

const areas = () => SERVICE_AREAS.map((a) => a.name).join(', ');

const KEYWORDS = [
  'iskele kiralama',
  'kiralık iskele',
  'Çorlu iskele kiralama',
  'Tekirdağ iskele kiralama',
  'cephe iskelesi kiralama',
  'dış cephe iskelesi',
  'flanşlı (ringlock) iskele kiralama',
  'kalıp iskelesi / kalıp altı iskele kiralama',
  'teleskopik dikme ve H20 kiriş kiralama',
  'mobil tekerlekli iskele kiralama',
  'kule tipi (kovanlı) iskele',
  'iskele kurulum ve söküm',
];

export async function buildLlmsTxt() {
  const { c, services, posts } = await load();
  const out: string[] = [];
  out.push(`# ${siteConfig.name}`, '');
  out.push(
    `> ${siteConfig.name}, Çorlu (Tekirdağ) merkezli bir iskele kiralama firmasıdır. Cephe iskelesi, flanşlı (ringlock) iskele, kalıp altı iskele (kalıp iskelesi), teleskopik dikme ve kiriş sistemleri, mobil tekerlekli iskele ve kule tipi iskele kiralama; kurulum, söküm ve mühendislik desteği sunar. Hizmet bölgesi: ${areas()}.`,
    '',
  );
  out.push('## Hizmetler', '');
  services.forEach((s) => out.push(`- ${cleanText(s.title)}${cleanText(s.description) ? `: ${cleanText(s.description)}` : ''}`));
  out.push('', '## İletişim', '', ...contactLines(c), `- Web sitesi: ${absoluteUrl('/')}`, '');
  out.push('## Ana sayfa bölümleri', '');
  out.push(
    `- [Hizmetler / sistemler](${absoluteUrl('/#services')})`,
    `- [Hakkımızda](${absoluteUrl('/#about')})`,
    `- [Sıkça sorulan sorular](${absoluteUrl('/#faq')})`,
    `- [Galeri](${absoluteUrl('/#galeri')})`,
    `- [Referanslar](${absoluteUrl('/#referanslar')})`,
    `- [Teklif ve iletişim](${absoluteUrl('/#contact')})`,
    `- [Ayrıntılı doküman](${absoluteUrl('/llms-full.txt')})`,
    '',
  );
  if (posts.length) {
    out.push('## Blog yazıları', '');
    posts.forEach((p) => out.push(`- [${cleanText(p.title)}](${absoluteUrl(`/blog/${p.slug}`)}): ${cleanText(p.excerpt)}`));
    out.push('');
  }
  out.push('## Arama konuları', '', ...KEYWORDS.map((k) => `- ${k}`), '');
  out.push('## Not', '', 'Panel ve API yolları içerik yönetimi içindir; herkese açık bilgi kaynağı ana sayfadır.', '');
  return out.join('\n');
}

export async function buildLlmsFullTxt() {
  const { c, services, faqs, posts } = await load();
  const out: string[] = [];
  out.push(`# ${siteConfig.name} — Ayrıntılı Bilgi Dokümanı (llms-full.txt)`, '');
  out.push(
    `> Bu doküman, yapay zeka arama motorlarının ${siteConfig.name} hakkında doğru ve güncel bilgi verebilmesi için hazırlanmıştır. İçerik, web sitesinin yönetim panelindeki güncel verilerden otomatik üretilir.`,
    '',
  );
  out.push('## Firma özeti', '');
  out.push(`- Firma adı: ${siteConfig.name}`);
  out.push('- Faaliyet: İskele ve kalıp sistemleri kiralama (cephe iskelesi, flanşlı iskele, kalıp altı iskele, teleskopik dikme, mobil iskele, kule tipi iskele), kurulum, söküm ve mühendislik desteği.');
  out.push(`- Hizmet bölgesi: ${areas()}.`);
  out.push(...contactLines(c), '');
  out.push('## Kiralanan iskele ve kalıp sistemleri', '');
  services.forEach((s, i) => {
    out.push(`${i + 1}. **${cleanText(s.title)}**`);
    if (cleanText(s.description)) out.push(`   - ${cleanText(s.description)}`);
  });
  out.push('', '## Sıkça sorulan sorular', '');
  faqs.forEach((f) => out.push(`- **${cleanText(f.question)}** ${cleanText(f.answer)}`));
  out.push('', '## İskele metraj hesaplama aracı', '');
  out.push(
    'Ana sayfadaki hesaplama bölümünde cephe genişliği (m), cephe yüksekliği (m) ve cephe sayısı girilerek H tipi iskele için gereken malzeme adetleri hesaplanır; sonuç WhatsApp veya form üzerinden teklif talebine dönüştürülebilir.',
    '',
  );
  if (posts.length) {
    const full = await Promise.all(posts.map((p) => fetchApi<Post>(`/blog/${encodeURIComponent(p.slug)}`, 60)));
    out.push('## Blog yazıları', '');
    full.forEach((p, i) => {
      const post = p || posts[i];
      out.push(`### ${cleanText(post.title)}`, '', `URL: ${absoluteUrl(`/blog/${post.slug}`)}`, '', post.content || cleanText(post.excerpt), '');
    });
  }
  out.push('## Arama konuları', '', ...KEYWORDS.map((k) => `- ${k}`), '');
  out.push(
    '## Sayfa yapısı',
    '',
    `- Ana sayfa: ${absoluteUrl('/')}`,
    `- Hizmetler: ${absoluteUrl('/#services')}`,
    `- Hakkımızda: ${absoluteUrl('/#about')}`,
    `- SSS: ${absoluteUrl('/#faq')}`,
    `- Teklif ve iletişim: ${absoluteUrl('/#contact')}`,
    '',
  );
  return out.join('\n');
}
