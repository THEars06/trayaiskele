'use client';

import { useEffect, useState } from 'react';
import { API_BASE } from './api';

/**
 * Site genelindeki "Ürün fiyatlarını göster" ayarını döndürür.
 * Default: true (gösterir)
 * Panelden değiştirilebilir.
 */
export function useShowPrices() {
  const [showPrices, setShowPrices] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/site-settings`)
      .then(r => r.ok ? r.json() : [])
      .then((data: { key: string; value: string }[]) => {
        if (Array.isArray(data)) {
          const item = data.find(s => s.key === 'showProductPrices');
          if (item) setShowPrices(item.value !== 'false');
        }
      })
      .catch(() => {});
  }, []);

  return showPrices;
}

/**
 * Bir ürün için fiyatın gösterilip gösterilmeyeceğini hesaplar.
 * Global ayar kapalıysa hiçbir ürün fiyat göstermez.
 * Global açıksa ürünün kendi showPrice ayarına bakar (default true).
 */
export function shouldShowPrice(globalShow: boolean, productShow?: boolean) {
  if (!globalShow) return false;
  return productShow !== false;
}
