import { createSeoMetadata } from '../seo';

export const metadata = createSeoMetadata({
  title: 'Veteriner Klinikler',
  description: 'Pet Town veteriner klinik hizmetleri, tedavi seçenekleri ve evcil hayvan sağlık çözümleri.',
  path: '/VeterinaryClinics',
  keywords: ['veteriner klinik', 'hayvan hastanesi', 'klinik hizmetleri'],
});

export default function VeterinaryClinicsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
