import { createSeoMetadata } from '../seo';

export const metadata = createSeoMetadata({
  title: 'Pet Otel',
  description: 'Pet Town pet otel hizmetleriyle evcil dostlarınız için güvenli, konforlu ve özenli konaklama.',
  path: '/pethotel',
  keywords: ['pet otel', 'kedi oteli', 'köpek oteli', 'evcil hayvan konaklama'],
});

export default function PetHotelLayout({ children }: { children: React.ReactNode }) {
  return children;
}
