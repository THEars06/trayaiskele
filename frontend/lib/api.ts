const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const API_BASE = `${API_URL}/api`;
export const UPLOAD_API = `${API_BASE}/upload`;

/**
 * Sitede kullanılan hazır iskele görselleri.
 * Eski dosya adları (/img/scaffolding-*.jpg) çalışmaya devam eder; ekranda ve
 * yapısal veride SEO uyumlu açıklayıcı dosya adı + Türkçe alt metin kullanılır.
 */
export const SEO_IMAGES: Record<string, { src: string; alt: string }> = {
  '/img/scaffolding-banner.jpg': {
    src: '/iskele/kiralik-iskele-santiye-corlu-trakya.jpg',
    alt: 'Şantiyede kurulu cephe iskelesi ve inşaat vinci – kiralık iskele hizmeti',
  },
  '/img/scaffolding-facade.jpg': {
    src: '/iskele/cephe-iskelesi-kiralama-corlu.jpg',
    alt: 'Çok katlı bir binada kurulu güvenlikli dış cephe iskelesi – cephe iskelesi kiralama',
  },
  '/img/scaffolding-shoring.jpg': {
    src: '/iskele/kalip-alti-iskele-kiralama.jpg',
    alt: 'Betonarme döşeme altında kurulu kalıp altı ağır yük iskelesi – kalıp iskelesi sistemi',
  },
  '/img/scaffolding-ringlock.jpg': {
    src: '/iskele/flansli-ringlock-iskele-kiralama.jpg',
    alt: 'Endüstriyel tesiste kurulu flanşlı (ringlock) modüler iskele sistemi',
  },
  '/img/scaffolding-props.jpg': {
    src: '/iskele/teleskopik-dikme-kalip-iskelesi.jpg',
    alt: 'Kalıp altında sıralı teleskopik dikmeler – teleskopik dikme ve kiriş kalıp sistemi',
  },
  '/img/scaffolding-mobile.jpg': {
    src: '/iskele/mobil-tekerlekli-iskele-kiralama.jpg',
    alt: 'Kilitlenebilir tekerlekli mobil iskele kulesi – mobil iskele kiralama',
  },
  '/img/scaffolding-about.jpg': {
    src: '/iskele/iskele-kurulum-ekibi-ekipman-kontrol.jpg',
    alt: 'İskele ekipmanlarını kontrol eden kurulum ekibi – iskele depolama ve hazırlık alanı',
  },
};

// Yeni (açıklayıcı) dosya adından alt metne ters arama.
const SEO_IMAGE_ALT_BY_SRC: Record<string, string> = Object.values(SEO_IMAGES).reduce(
  (acc, v) => ({ ...acc, [v.src]: v.alt }),
  {} as Record<string, string>,
);

/** Panelden/koddan gelen görsel yolu için SEO uyumlu alt metin döndürür. */
export const getImageAlt = (img: string | undefined, fallback: string) => {
  if (!img) return fallback;
  return SEO_IMAGES[img]?.alt || SEO_IMAGE_ALT_BY_SRC[img] || fallback;
};

/** Başlığı olan görsel için, başlıkla birebir aynı olmayan açıklayıcı alt metin. */
export const titleAlt = (title?: string | null) => `${cleanText(title)} – iskele sistemi görseli`;

/** Boşluk/satır sonlarını sadeleştirir (panelden çok satırlı başlık/alt yazı girilebilir). */
export const cleanText = (s?: string | null) => (s || '').replace(/\s+/g, ' ').trim();

/**
 * Görsel URL'lerini frontend'e uygun forma çevirir.
 *  - /uploads/... ve panel /img/... => backend static (API_URL)
 *  - /iskele/... ve /giphy.gif vb.  => frontend public (olduğu gibi)
 */
export const getImageSrc = (img: string) => {
  if (!img) return img;
  if (img.startsWith('http://') || img.startsWith('https://')) return img;
  if (img.startsWith('/uploads')) return `${API_URL}${img}`;
  if (SEO_IMAGES[img]) return SEO_IMAGES[img].src;
  if (img.startsWith('/iskele/')) return img;
  if (img.startsWith('/img/scaffolding-')) return img;
  if (img.startsWith('/img/')) return `${API_URL}/uploads/${img.slice(5)}`;
  return img;
};
