import { createSeoMetadata } from '../seo';

export const metadata = createSeoMetadata({
  title: 'Veteriner Hizmetleri',
  description: 'Pet Town veteriner hizmetleri: muayene, aşı, koruyucu hekimlik, cerrahi, teşhis ve acil bakım çözümleri.',
  path: '/services',
  keywords: ['veteriner hizmetleri', 'aşı', 'muayene', 'cerrahi', 'acil veteriner'],
});

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
