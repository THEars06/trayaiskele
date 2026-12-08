'use client';

import { useEffect, useState } from 'react';
import { API_BASE } from '@/lib/api';

export type PublicContentFlags = {
  projects: boolean;
  gallery: boolean;
  references: boolean;
  blog: boolean;
};

async function hasItems(path: string): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}${path}`, { cache: 'no-store' });
    if (!res.ok) return false;
    const data = await res.json();
    return Array.isArray(data) && data.length > 0;
  } catch {
    return false;
  }
}

/** Panelden eklenen içerik yenilemede görünsün diye istekler önbelleğe alınmaz. */
export function usePublicContentFlags(): PublicContentFlags {
  const [flags, setFlags] = useState<PublicContentFlags>({
    projects: false,
    gallery: false,
    references: false,
    blog: false,
  });

  useEffect(() => {
    let cancelled = false;
    Promise.all([hasItems('/projects'), hasItems('/gallery'), hasItems('/references'), hasItems('/blog')]).then(
      ([projects, gallery, references, blog]) => {
        if (!cancelled) setFlags({ projects, gallery, references, blog });
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  return flags;
}
