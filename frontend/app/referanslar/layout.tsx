import { createSeoMetadata } from '../seo';

export const metadata = createSeoMetadata({
  title: 'Referanslarımız',
  description: 'Trakya İskele Metal ile çalışan firmalar ve iş ortaklarımız.',
  path: '/referanslar',
});

export default function ReferanslarLayout({ children }: { children: React.ReactNode }) {
  return children;
}
