'use client';

import { useEffect, useState } from 'react';
import { API_BASE, getImageSrc } from '@/lib/api';

interface HeroItem {
  title: string;
  bgImage: string;
  href: string;
  isActive?: boolean;
}

const FALLBACK_IMAGES: Record<string, string> = {
  '/VeterinaryClinics': '/giphy.gif',
  '/petshop': '/funny+pug+shopping+gif+meme.gif',
  '/pethotel': '/9e12380306c779156912f1b511817a7a.gif',
};

export function useHeroItem(href: string) {
  const [bgImage, setBgImage] = useState(FALLBACK_IMAGES[href] || '/giphy.gif');
  const [title, setTitle] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/hero`)
      .then((res) => res.json())
      .then((data: HeroItem[]) => {
        if (!Array.isArray(data)) return;
        const match = data.find(
          (item) =>
            item.isActive !== false &&
            (item.href === href || item.href === `${href}/`),
        );
        if (match?.bgImage) setBgImage(getImageSrc(match.bgImage));
        if (match?.title) setTitle(match.title);
      })
      .catch(() => {});
  }, [href]);

  return { bgImage, title };
}
