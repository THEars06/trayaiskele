import { fetchApi, toContactMap } from './server-data';

export interface BlogPostSummary {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  image: string;
  coverImage: string;
  coverAlt: string;
  metaTitle: string;
  metaDescription: string;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  readingMinutes: number;
  wordCount: number;
}

export interface BlogPostFull extends BlogPostSummary {
  content: string;
}

export const getBlogPosts = async () => (await fetchApi<BlogPostSummary[]>('/blog')) || [];

export const getBlogPost = async (slug: string) =>
  fetchApi<BlogPostFull>(`/blog/${encodeURIComponent(slug)}`);

export async function getContactMap() {
  return toContactMap(await fetchApi('/contact-info', 60));
}

export const postDate = (p: Pick<BlogPostSummary, 'publishedAt' | 'createdAt'>) => p.publishedAt || p.createdAt;

export const formatDateTr = (iso: string) =>
  new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' });

/** WhatsApp için telefonu uluslararası biçime çevirir. */
export function waNumber(raw?: string) {
  const digits = (raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 11 && digits.startsWith('0')) return `90${digits.slice(1)}`;
  if (digits.length === 10 && digits.startsWith('5')) return `90${digits}`;
  return digits;
}
