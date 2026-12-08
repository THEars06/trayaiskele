'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { usePublicContentFlags } from '@/lib/usePublicContentFlags';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === '/';
  const content = usePublicContentFlags();
  // Ana sayfa dışındaki sayfalarda #bölüm bağlantıları ana sayfaya yönlendirir
  const resolveHref = (href: string) => (href.startsWith('#') && !isHome ? `/${href}` : href);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const navLinks = [
    { name: 'Ana Sayfa', href: '#hero' },
    { name: 'Sistemler', href: '#services' },
    { name: 'İskele Hesaplama', href: '#hesaplama' },
    { name: 'Kurumsal', href: '#about' },
    { name: 'Projeler', href: '#projeler', show: content.projects },
    { name: 'Galeri', href: '#galeri', show: content.gallery },
    { name: 'Referanslar', href: '#referanslar', show: content.references },
    { name: 'SSS', href: '#faq' },
    { name: 'Blog', href: '/blog', show: content.blog },
    { name: 'İletişim', href: '#contact' },
  ].filter((link) => link.show !== false);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.startsWith('#')) return;
    if (!isHome) {
      setIsMobileMenuOpen(false);
      return; // ana sayfaya normal bağlantı olarak gider
    }
    e.preventDefault();
    setIsMobileMenuOpen(false);
    document.body.style.overflow = '';

    const id = href.slice(1);
    const target = document.getElementById(id);
    if (target) {
      const navOffset = 88;
      const top = target.getBoundingClientRect().top + window.scrollY - navOffset;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      window.history.replaceState(null, '', href);
    }
  };

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled || isMobileMenuOpen
          ? 'bg-[#111317]/95 backdrop-blur-md shadow-2xl border-b border-white/10 py-2.5'
          : 'bg-[#111317]/85 backdrop-blur-sm border-b border-white/5 py-3.5'
      }`}
    >
      {/* Top Crimson Accent Line */}
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#D91E26] via-[#EF4444] to-[#B2151C]" />

      <div className="container mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <a
            href={resolveHref('#hero')}
            className="flex items-center group flex-shrink-0"
            onClick={(e) => handleNavClick(e, '#hero')}
          >
            <div className="relative h-11 w-44 sm:h-12 sm:w-52 lg:h-14 lg:w-60 transition-transform duration-300 group-hover:scale-[1.02]">
              <Image
                src="/trakya-logo.png?v=2"
                alt="Trakya İskele Metal logosu"
                fill
                priority
                unoptimized
                className="object-contain object-left"
              />
            </div>
          </a>

          {/* Desktop Navigation */}
          <div className="hidden xl:flex items-center gap-5">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={resolveHref(link.href)}
                onClick={(e) => handleNavClick(e, link.href)}
                className="text-sm font-medium tracking-wide text-gray-200 hover:text-white transition-colors relative group py-1 whitespace-nowrap"
              >
                {link.name}
                <span className="absolute -bottom-0.5 left-0 w-0 h-0.5 bg-[#D91E26] transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </div>

          {/* CTA Button */}
          <div className="hidden xl:flex items-center gap-3">
            <a
              href={resolveHref('#contact')}
              onClick={(e) => handleNavClick(e, '#contact')}
              className="inline-flex items-center gap-2 bg-[#D91E26] hover:bg-[#B2151C] text-white font-semibold px-5 py-2.5 rounded-xl shadow-lg shadow-[#D91E26]/25 hover:shadow-[#D91E26]/40 transition-all duration-300 text-sm whitespace-nowrap"
            >
              <span>Teklif Al</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="xl:hidden p-2.5 text-gray-200 hover:text-white rounded-xl hover:bg-white/10 transition-colors"
            aria-label="Menüyü aç/kapat"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isMobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="xl:hidden mt-4 py-4 bg-[#181B22] rounded-2xl shadow-2xl border border-white/10 animate-fade-in-up max-h-[calc(100vh-6rem)] overflow-y-auto">
            <div className="flex flex-col gap-1 px-4">
              {navLinks.map((link) => (
                <a
                  key={link.name}
                  href={resolveHref(link.href)}
                  className="py-3 px-4 text-gray-200 hover:text-white hover:bg-white/5 rounded-xl transition-all font-medium text-base"
                  onClick={(e) => handleNavClick(e, link.href)}
                >
                  {link.name}
                </a>
              ))}
              <hr className="my-2 border-white/10" />
              <a
                href={resolveHref('#contact')}
                onClick={(e) => handleNavClick(e, '#contact')}
                className="w-full bg-[#D91E26] hover:bg-[#B2151C] text-white font-semibold py-3 rounded-xl shadow-md transition-all text-center block"
              >
                Hızlı Teklif Al
              </a>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
