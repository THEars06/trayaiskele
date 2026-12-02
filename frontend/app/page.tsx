'use client';

import { useEffect, useState } from 'react';
import { API_BASE } from '@/lib/api';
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

const componentMap: Record<string, React.ComponentType> = {
  Hero,
  Services,
  Calculator,
  About,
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
  { id: 'projects-auto', component: 'Projects', order: 5, isActive: true },
  { id: 'gallery-auto', component: 'Gallery', order: 6, isActive: true },
  { id: 'references-auto', component: 'References', order: 7, isActive: true },
  { id: '5', component: 'Faq', order: 8, isActive: true },
  { id: '6', component: 'Testimonials', order: 6, isActive: true },
  { id: '7', component: 'Contact', order: 7, isActive: true },
];

export default function Home() {
  const [sections, setSections] = useState<HomeSection[]>(DEFAULT_SECTIONS);

  useEffect(() => {
    fetch(`${API_BASE}/home-sections/active`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const filtered = data.filter((s: HomeSection) => Boolean(componentMap[s.component]));
          if (filtered.length > 0) {
            const hasCalculator = filtered.some((s: HomeSection) => s.component === 'Calculator');
            if (!hasCalculator) {
              const servicesIdx = filtered.findIndex((s: HomeSection) => s.component === 'Services');
              const insertAt = servicesIdx >= 0 ? servicesIdx + 1 : 1;
              filtered.splice(insertAt, 0, { id: 'calc-auto', component: 'Calculator', order: insertAt + 1, isActive: true });
            }
            const extras = [
              { id: 'projects-auto', component: 'Projects' },
              { id: 'gallery-auto', component: 'Gallery' },
              { id: 'references-auto', component: 'References' },
            ].filter((s) => !filtered.some((x: HomeSection) => x.component === s.component));
            if (extras.length > 0) {
              const aboutIdx = filtered.findIndex((s: HomeSection) => s.component === 'About');
              const faqIdx = filtered.findIndex((s: HomeSection) => s.component === 'Faq');
              const insertAt = aboutIdx >= 0 ? aboutIdx + 1 : faqIdx >= 0 ? faqIdx : filtered.length;
              extras.forEach((s, i) => {
                filtered.splice(insertAt + i, 0, { ...s, order: insertAt + i + 1, isActive: true });
              });
            }
            setSections(filtered);
          }
        }
      })
      .catch(() => {});
  }, []);

  return (
    <>
      {sections.map((section) => {
        const Component = componentMap[section.component];
        if (!Component) return null;
        return <Component key={section.id} />;
      })}
    </>
  );
}
