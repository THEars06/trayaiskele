import { createSeoMetadata } from '../seo';

export const metadata = createSeoMetadata({
  title: 'Hakkımızda',
  description: 'Pet Town Veteriner Kliniği hakkında bilgi alın; uzman kadromuz, modern ekipmanlarımız ve evcil dostlara sevgi dolu yaklaşımımız.',
  path: '/about',
  keywords: ['hakkımızda', 'veteriner kliniği hakkında', 'Pet Town hakkında'],
});

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
