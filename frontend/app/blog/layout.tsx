import { createSeoMetadata } from '../seo';

export const metadata = createSeoMetadata({
  title: 'Blog & Haberler',
  description: 'Evcil hayvan sağlığı, beslenme, bakım ve veteriner önerileri hakkında Pet Town blog yazıları ve güncel haberler.',
  path: '/blog',
  keywords: ['veteriner blog', 'evcil hayvan sağlığı', 'kedi bakımı', 'köpek bakımı', 'pet haberleri'],
});

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return children;
}
