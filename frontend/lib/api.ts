const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const API_BASE = `${API_URL}/api`;
export const UPLOAD_API = `${API_BASE}/upload`;

/**
 * Görsel URL'lerini frontend'e uygun forma çevirir.
 *  - /img/...      => Next.js public klasöründen direkt serve edilir (prefix yok)
 *  - /uploads/...  => Eski yüklemeler, backend'in static asset'lerinden çekilir
 *  - diğerleri    => olduğu gibi (tam URL veya /static asset)
 */
export const getImageSrc = (img: string) => {
  if (!img) return img;
  if (img.startsWith('/uploads')) return `${API_URL}${img}`;
  return img;
};
