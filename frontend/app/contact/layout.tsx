import { createSeoMetadata } from '../seo';

export const metadata = createSeoMetadata({
  title: 'İletişim',
  description: 'Pet Town Veteriner Kliniği iletişim bilgileri, adres, çalışma saatleri ve yol tarifi.',
  path: '/contact',
  keywords: ['veteriner iletişim', 'Pet Town adres', 'veteriner telefon', 'klinik çalışma saatleri'],
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
