import { createSeoMetadata } from '../seo';

export const metadata = createSeoMetadata({
  title: 'Galeri',
  description: 'Trakya İskele Metal iskele kurulumları, şantiye ve ekip çalışmalarından görüntüler.',
  path: '/galeri',
});

export default function GaleriLayout({ children }: { children: React.ReactNode }) {
  return children;
}
