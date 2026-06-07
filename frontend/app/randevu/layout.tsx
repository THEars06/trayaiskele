import { createSeoMetadata } from '../seo';

export const metadata = createSeoMetadata({
  title: 'Randevu Al',
  description: 'Pet Town Veteriner Kliniği için hızlıca veteriner randevusu oluşturun.',
  path: '/randevu',
  keywords: ['veteriner randevu', 'randevu al', 'Pet Town randevu'],
});

export default function AppointmentLayout({ children }: { children: React.ReactNode }) {
  return children;
}
