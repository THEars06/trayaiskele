import { createSeoMetadata } from '../seo';

export const metadata = createSeoMetadata({
  title: 'Ekibimiz',
  description: 'Pet Town Veteriner Kliniği uzman veteriner hekimleri ve deneyimli ekibiyle tanışın.',
  path: '/team',
  keywords: ['veteriner ekibi', 'veteriner hekimler', 'Pet Town ekibi'],
});

export default function TeamLayout({ children }: { children: React.ReactNode }) {
  return children;
}
