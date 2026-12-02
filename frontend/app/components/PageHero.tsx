import type { ReactNode } from 'react';

export default function PageHero({
  badge,
  title,
  subtitle,
}: {
  badge: string;
  title: ReactNode;
  subtitle?: string;
}) {
  return (
    <section className="gradient-hero text-white pt-32 sm:pt-36 pb-12 sm:pb-16 relative overflow-hidden">
      <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#D91E26]/10 blur-3xl pointer-events-none" />
      <div className="container mx-auto px-4 sm:px-6 relative">
        <div className="text-center max-w-3xl mx-auto">
          <span className="inline-block px-4 py-1.5 bg-[#D91E26]/15 text-[#EF4444] font-semibold rounded-full text-xs sm:text-sm tracking-wider mb-4">
            {badge}
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4">{title}</h1>
          {subtitle && <p className="text-base sm:text-lg text-gray-300 leading-relaxed">{subtitle}</p>}
        </div>
      </div>
    </section>
  );
}
