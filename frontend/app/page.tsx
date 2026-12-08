import { fetchApi, onlyActive, toContactMap } from '@/lib/server-data';
import { SiteDataProvider } from '@/lib/SiteData';
import Hero from './components/Hero';
import Services from './components/Services';
import Calculator from './components/Calculator';
import About from './components/About';
import Faq from './components/Faq';
import Testimonials from './components/Testimonials';
import Contact from './components/Contact';
import Projects from './components/Projects';
import Gallery from './components/Gallery';
import References from './components/References';
import Summary from './components/Summary';
import RecentPosts from './components/RecentPosts';

// Panelden girilen içerik her istekte güncel okunur (ve ilk HTML'e yazılır).
export const dynamic = 'force-dynamic';

const componentMap: Record<string, React.ComponentType> = {
  Hero,
  Services,
  Calculator,
  About,
  Summary,
  RecentPosts,
  Faq,
  Testimonials,
  Contact,
  Projects,
  Gallery,
  References,
};

interface HomeSection {
  id: string;
  component: string;
  order: number;
  isActive: boolean;
}

const DEFAULT_SECTIONS: HomeSection[] = [
  { id: '1', component: 'Hero', order: 1, isActive: true },
  { id: '2', component: 'Services', order: 2, isActive: true },
  { id: '3', component: 'Calculator', order: 3, isActive: true },
  { id: '4', component: 'About', order: 4, isActive: true },
  { id: 'summary-auto', component: 'Summary', order: 5, isActive: true },
  { id: 'projects-auto', component: 'Projects', order: 6, isActive: true },
  { id: 'gallery-auto', component: 'Gallery', order: 7, isActive: true },
  { id: 'references-auto', component: 'References', order: 8, isActive: true },
  { id: '5', component: 'Faq', order: 9, isActive: true },
  { id: 'blog-auto', component: 'RecentPosts', order: 10, isActive: true },
  { id: '6', component: 'Testimonials', order: 11, isActive: true },
  { id: '7', component: 'Contact', order: 12, isActive: true },
];

function resolveSections(data: unknown): HomeSection[] {
  if (!Array.isArray(data) || data.length === 0) return DEFAULT_SECTIONS;
  const filtered: HomeSection[] = data.filter((s: HomeSection) => Boolean(componentMap[s.component]));
  if (filtered.length === 0) return DEFAULT_SECTIONS;

  if (!filtered.some((s) => s.component === 'Calculator')) {
    const servicesIdx = filtered.findIndex((s) => s.component === 'Services');
    const insertAt = servicesIdx >= 0 ? servicesIdx + 1 : 1;
    filtered.splice(insertAt, 0, { id: 'calc-auto', component: 'Calculator', order: insertAt + 1, isActive: true });
  }

  const extras = [
    { id: 'summary-auto', component: 'Summary' },
    { id: 'projects-auto', component: 'Projects' },
    { id: 'gallery-auto', component: 'Gallery' },
    { id: 'references-auto', component: 'References' },
  ].filter((s) => !filtered.some((x) => x.component === s.component));
  if (extras.length > 0) {
    const aboutIdx = filtered.findIndex((s) => s.component === 'About');
    const faqIdx = filtered.findIndex((s) => s.component === 'Faq');
    const insertAt = aboutIdx >= 0 ? aboutIdx + 1 : faqIdx >= 0 ? faqIdx : filtered.length;
    extras.forEach((s, i) => {
      filtered.splice(insertAt + i, 0, { ...s, order: insertAt + i + 1, isActive: true });
    });
  }

  // "Son yazılar" şeridi: SSS bölümünden sonra (yoksa Testimonials/Contact öncesi)
  if (!filtered.some((s) => s.component === 'RecentPosts')) {
    const faqIdx = filtered.findIndex((s) => s.component === 'Faq');
    const contactIdx = filtered.findIndex((s) => s.component === 'Contact');
    const at = faqIdx >= 0 ? faqIdx + 1 : contactIdx >= 0 ? contactIdx : filtered.length;
    filtered.splice(at, 0, { id: 'blog-auto', component: 'RecentPosts', order: at + 1, isActive: true });
  }
  return filtered;
}

export default async function Home() {
  const [sectionsRes, contact, services, faq, hero, aboutStats, aboutFeatures, gallery, projects, references, posts] =
    await Promise.all([
      fetchApi('/home-sections/active'),
      fetchApi('/contact-info'),
      fetchApi('/services'),
      fetchApi('/faq'),
      fetchApi('/hero'),
      fetchApi('/about/stats'),
      fetchApi('/about/features'),
      fetchApi('/gallery'),
      fetchApi('/projects'),
      fetchApi('/references'),
      fetchApi('/blog'),
    ]);

  const sections = resolveSections(sectionsRes);

  const list = (x: unknown) => (Array.isArray(x) ? (x as never[]) : undefined);

  return (
    <SiteDataProvider
      value={{
        contact: contact ? toContactMap(contact) : undefined,
        services: services ? onlyActive(services as never[]) : undefined,
        faq: faq ? onlyActive(faq as never[]) : undefined,
        hero: list(hero),
        aboutStats: list(aboutStats),
        aboutFeatures: list(aboutFeatures),
        gallery: list(gallery),
        projects: list(projects),
        references: list(references),
        posts: list(posts),
      }}
    >
      {sections.map((section) => {
        const Component = componentMap[section.component];
        if (!Component) return null;
        return <Component key={section.id} />;
      })}
    </SiteDataProvider>
  );
}
