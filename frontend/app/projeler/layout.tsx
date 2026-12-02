import { createSeoMetadata } from '../seo';

export const metadata = createSeoMetadata({
  title: 'Projelerimiz',
  description: 'Trakya İskele Metal tarafından tamamlanan iskele ve kalıp sistemi projeleri.',
  path: '/projeler',
});

export default function ProjelerLayout({ children }: { children: React.ReactNode }) {
  return children;
}
