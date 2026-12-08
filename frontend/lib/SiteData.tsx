'use client';

import { createContext, useContext } from 'react';

/**
 * Sunucuda (SSR) çekilen site verisi. Bileşenler başlangıç durumunu buradan alır;
 * böylece içerik ilk HTML'de bulunur (arama motorları + yapay zeka tarayıcıları için)
 * ve istemci tarafında yine de güncel veri çekilmeye devam eder.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
export interface SiteData {
  contact?: Record<string, string>;
  services?: any[];
  faq?: any[];
  hero?: any[];
  aboutStats?: any[];
  aboutFeatures?: any[];
  gallery?: any[];
  projects?: any[];
  references?: any[];
  posts?: any[];
}

const Ctx = createContext<SiteData>({});

export function SiteDataProvider({ value, children }: { value: SiteData; children: React.ReactNode }) {
  const parent = useContext(Ctx);
  return <Ctx.Provider value={{ ...parent, ...value }}>{children}</Ctx.Provider>;
}

export const useSiteData = () => useContext(Ctx);
