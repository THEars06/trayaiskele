'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { API_BASE } from '@/lib/api';

const componentMap: Record<string, React.ComponentType> = {
  Hero: dynamic(() => import('./components/Hero')),
  About: dynamic(() => import('./components/About')),
  Services: dynamic(() => import('./components/Services')),
  Faq: dynamic(() => import('./components/Faq')),
  Blog: dynamic(() => import('./components/Blog')),
  Team: dynamic(() => import('./components/Team')),
  Testimonials: dynamic(() => import('./components/Testimonials')),
  Contact: dynamic(() => import('./components/Contact')),
};

interface HomeSection {
  id: string;
  component: string;
  order: number;
  isActive: boolean;
}

export default function Home() {
  const [sections, setSections] = useState<HomeSection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/home-sections/active`)
      .then((res) => res.json())
      .then((data) => {
        setSections(data);
        setLoading(false);
      })
      .catch(() => {
        setSections([
          { id: '1', component: 'Hero', order: 1, isActive: true },
          { id: '2', component: 'About', order: 2, isActive: true },
          { id: '3', component: 'Faq', order: 3, isActive: true },
          { id: '4', component: 'Blog', order: 4, isActive: true },
          { id: '5', component: 'Testimonials', order: 5, isActive: true },
          { id: '6', component: 'Contact', order: 6, isActive: true },
        ]);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <svg className="animate-spin h-8 w-8 text-[var(--primary)]" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      </div>
    );
  }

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
