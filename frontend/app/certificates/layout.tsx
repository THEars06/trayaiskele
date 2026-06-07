import { createSeoMetadata } from '../seo';

export const metadata = createSeoMetadata({
  title: 'Sertifikalar',
  description: 'Pet Town ekibinin sahip olduğu veterinerlik sertifikalarını, uzmanlık belgelerini ve detaylı açıklamalarını inceleyin.',
  path: '/certificates',
  keywords: ['veteriner sertifikaları', 'uzmanlık belgeleri', 'Pet Town sertifikalar'],
});

export default function CertificatesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
