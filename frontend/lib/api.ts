const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const API_BASE = `${API_URL}/api`;
export const UPLOAD_API = `${API_BASE}/upload`;

/**
 * Görsel URL'lerini frontend'e uygun forma çevirir.
 *  - /uploads/... ve panel /img/... => backend static (API_URL)
 *  - /giphy.gif vb.                 => frontend public (olduğu gibi)
 */
export const getImageSrc = (img: string) => {
  if (!img) return img;
  if (img.startsWith('http://') || img.startsWith('https://')) return img;
  if (img.startsWith('/uploads')) return `${API_URL}${img}`;
  if (img.startsWith('/img/scaffolding-')) return img;
  if (img.startsWith('/img/')) return `${API_URL}/uploads/${img.slice(5)}`;
  return img;
};
