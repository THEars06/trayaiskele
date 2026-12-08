import { API_BASE } from './api';

// Sunucu tarafı istekler mümkünse aynı makinedeki API'ye (INTERNAL_API_URL) gider; yoksa public API adresi kullanılır.
const SERVER_API_BASE = (process.env.INTERNAL_API_URL || API_BASE).replace(/\/$/, '');

/** Sunucu tarafı (SSR) veri çekme yardımcıları. Hata olursa null döner (sayfa yine render edilir). */
export async function fetchApi<T = unknown>(path: string, revalidate?: number): Promise<T | null> {
  try {
    const res = await fetch(`${SERVER_API_BASE}${path}`, revalidate ? { next: { revalidate } } : { cache: 'no-store' });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export function toContactMap(list: unknown): Record<string, string> {
  const map: Record<string, string> = {};
  if (Array.isArray(list)) {
    for (const item of list as Array<{ key?: string; value?: string }>) {
      if (item?.key && item.value) map[item.key] = item.value;
    }
  }
  return map;
}

export const onlyActive = <T extends { isActive?: boolean }>(list: T[] | null | undefined): T[] =>
  Array.isArray(list) ? list.filter((x) => x.isActive !== false) : [];
