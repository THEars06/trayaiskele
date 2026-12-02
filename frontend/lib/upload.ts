import { UPLOAD_API } from './api';

const MAX_DIM = 2400; // uzun kenar (px) — daha büyük fotoğraflar yüklemeden önce küçültülür
const MAX_BYTES = 20 * 1024 * 1024;

async function downscale(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const maxSide = Math.max(bitmap.width, bitmap.height);
    const needs = maxSide > MAX_DIM || (file.type === 'image/jpeg' && file.size > 3 * 1024 * 1024);
    if (!needs) {
      bitmap.close?.();
      return file;
    }
    const scale = Math.min(1, MAX_DIM / maxSide);
    const w = Math.max(1, Math.round(bitmap.width * scale));
    const h = Math.max(1, Math.round(bitmap.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, w, h);
    bitmap.close?.();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, file.type, 0.88));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name, { type: file.type });
  } catch {
    return file;
  }
}

/** Tek bir resmi /api/upload'a yükler ve /uploads/... yolunu döner. */
export async function uploadImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Sadece resim dosyaları yüklenebilir');
  const prepared = await downscale(file);
  if (prepared.size > MAX_BYTES) throw new Error('Dosya çok büyük (en fazla 20 MB)');
  const fd = new FormData();
  fd.append('file', prepared);
  const res = await fetch(UPLOAD_API, {
    method: 'POST',
    headers: { Authorization: `Bearer ${localStorage.getItem('token') || ''}` },
    body: fd,
  });
  if (res.status === 401) throw new Error('Oturum süresi doldu, lütfen tekrar giriş yapın');
  if (!res.ok) throw new Error('Yükleme başarısız oldu');
  const data = await res.json();
  if (!data?.url) throw new Error('Yükleme başarısız oldu');
  return data.url as string;
}

export const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${typeof window !== 'undefined' ? localStorage.getItem('token') || '' : ''}`,
});
