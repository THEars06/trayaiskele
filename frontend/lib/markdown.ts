import { slugify } from './slug';

/**
 * Küçük, güvenli Markdown dönüştürücü.
 * - Ham HTML KABUL EDİLMEZ: tüm metin önce HTML-kaçışlanır (XSS'e karşı).
 * - Bağlantılar yalnızca http(s), mailto, tel, "/" ve "#" ile başlayabilir.
 * Desteklenen: ## / ### / #### başlıklar, paragraf, - / * ve 1. listeler, **kalın**, *italik*,
 * `kod`, [bağlantı](url), > alıntı, --- çizgi, ![alt](/uploads/..) görsel.
 */
export interface MdHeading {
  id: string;
  text: string;
  level: number;
}

export function escapeHtml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const SAFE_LINK = /^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i;
const SAFE_IMG = /^(\/uploads\/|\/iskele\/|\/img\/|https?:\/\/)/i;

function inline(raw: string): string {
  let t = escapeHtml(raw);
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label: string, url: string) => {
    const plainUrl = url.replace(/&amp;/g, '&');
    if (!SAFE_LINK.test(plainUrl)) return label;
    const external = /^https?:\/\//i.test(plainUrl);
    return `<a href="${url}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${label}</a>`;
  });
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/(^|[\s(>])\*([^*\n]+)\*(?=[\s).,;:!?<]|$)/g, '$1<em>$2</em>');
  return t;
}

export function renderMarkdown(md: string): { html: string; headings: MdHeading[] } {
  const lines = (md || '').replace(/\r\n?/g, '\n').split('\n');
  const out: string[] = [];
  const headings: MdHeading[] = [];
  const usedIds = new Set<string>();
  let para: string[] = [];
  let list: { type: 'ul' | 'ol'; items: string[] } | null = null;
  let quote: string[] = [];

  const flushPara = () => {
    if (para.length) out.push(`<p>${inline(para.join(' '))}</p>`);
    para = [];
  };
  const flushList = () => {
    if (list) out.push(`<${list.type}>${list.items.map((i) => `<li>${inline(i)}</li>`).join('')}</${list.type}>`);
    list = null;
  };
  const flushQuote = () => {
    if (quote.length) out.push(`<blockquote><p>${inline(quote.join(' '))}</p></blockquote>`);
    quote = [];
  };
  const flushAll = () => {
    flushPara();
    flushList();
    flushQuote();
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      flushAll();
      continue;
    }
    const h = trimmed.match(/^(#{1,4})\s+(.+?)\s*#*$/);
    if (h) {
      flushAll();
      const level = Math.min(4, Math.max(2, h[1].length === 1 ? 2 : h[1].length));
      const text = h[2].replace(/\*\*/g, '');
      let id = slugify(text) || 'bolum';
      let n = 2;
      while (usedIds.has(id)) id = `${slugify(text) || 'bolum'}-${n++}`;
      usedIds.add(id);
      headings.push({ id, text, level });
      out.push(`<h${level} id="${id}">${inline(h[2])}</h${level}>`);
      continue;
    }
    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      flushAll();
      out.push('<hr />');
      continue;
    }
    const img = trimmed.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
    if (img) {
      flushAll();
      const src = img[2];
      if (SAFE_IMG.test(src)) {
        out.push(`<figure><img src="${escapeHtml(src)}" alt="${escapeHtml(img[1])}" loading="lazy" /></figure>`);
      }
      continue;
    }
    const ul = trimmed.match(/^[-*]\s+(.+)$/);
    const ol = trimmed.match(/^\d+[.)]\s+(.+)$/);
    if (ul || ol) {
      flushPara();
      flushQuote();
      const type = ul ? 'ul' : 'ol';
      if (list && list.type !== type) flushList();
      if (!list) list = { type, items: [] };
      list.items.push((ul || ol)![1]);
      continue;
    }
    const q = trimmed.match(/^>\s?(.*)$/);
    if (q) {
      flushPara();
      flushList();
      quote.push(q[1]);
      continue;
    }
    flushList();
    flushQuote();
    para.push(trimmed);
  }
  flushAll();
  return { html: out.join('\n'), headings };
}
