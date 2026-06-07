import { createSeoMetadata } from '../seo';

export const metadata = createSeoMetadata({
  title: 'Petshop',
  description: 'Pet Town petshop ürünleri, mama, bakım ürünleri ve evcil hayvan ihtiyaçlarını inceleyin.',
  path: '/petshop',
  keywords: ['petshop', 'pet ürünleri', 'mama', 'kedi ürünleri', 'köpek ürünleri'],
});

export default function PetshopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
