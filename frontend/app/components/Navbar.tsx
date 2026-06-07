'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showAnimatedLogo, setShowAnimatedLogo] = useState(true);
  const pathname = usePathname();

  // Bu sayfalarda hero karanlık olduğu için navbar yazıları beyaz olmalı
  const darkHeroPages = ['/VeterinaryClinics', '/petshop', '/pethotel'];
  const hasDarkHero = darkHeroPages.includes(pathname);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Ana Sayfa', href: '/' },
    { name: 'Hizmetlerimiz', href: '/services' },
    { name: 'Hakkımızda', href: '/about' },
    { name: 'Ekibimiz', href: '/team' },
    { name: 'Sertifikalar', href: '/certificates' },
    { name: 'Blog', href: '/blog' },
    { name: 'İletişim', href: '/contact' },
  ];

  // Scroll olmadığında ve karanlık hero varsa beyaz, scroll varsa gri
  const textColor = isScrolled ? 'text-gray-700' : (hasDarkHero ? 'text-white' : 'text-gray-700');
  const mobileButtonColor = isScrolled ? 'text-gray-700' : (hasDarkHero ? 'text-white' : 'text-gray-700');

  // Mobil menü açıkken arka planda scroll'u kilitle
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 py-2 lg:py-3 ${
        isScrolled || isMobileMenuOpen
          ? 'bg-white/95 backdrop-blur-md shadow-lg'
          : 'bg-transparent'
      }`}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-12">
        <div className="flex items-center justify-between">
          {/* Logo - Bitişik olacak şekilde */}
          <Link href="/" className="flex items-center group" onClick={() => setIsMobileMenuOpen(false)}>
            <div className="relative flex h-12 w-16 flex-shrink-0 items-center overflow-hidden bg-transparent sm:h-14 sm:w-20 lg:h-20 lg:w-28 transition-transform group-hover:scale-105">
              {!hasDarkHero && showAnimatedLogo ? (
                <video
                  className="block h-full w-full scale-[1.35] border-0 object-contain outline-none mix-blend-multiply [clip-path:inset(2px)] [filter:brightness(1.12)_contrast(1.25)_saturate(1.05)]"
                  autoPlay
                  muted
                  playsInline
                  preload="auto"
                  aria-label="Pet Town Logo"
                  onEnded={() => setShowAnimatedLogo(false)}
                  onError={() => setShowAnimatedLogo(false)}
                >
                  <source src="/kral_kopek_yrüyerek_gelsin_kde.webm" type="video/webm" />
                  <source src="/kral_kopek_yrüyerek_gelsin_kde.mp4" type="video/mp4" />
                </video>
              ) : (
                <Image
                  src="/wetlogo-Photoroom.png"
                  alt="Pet Town Logo"
                  fill
                  className="object-contain"
                />
              )}
            </div>
            <div 
              style={{ marginLeft: '-22px' }}
              className="relative w-24 h-12 sm:w-28 sm:h-14 lg:w-36 lg:h-20 transition-transform group-hover:scale-105"
            >
              <Image
                src="/vetİsmi-Photoroom.png"
                alt="Pet Town"
                fill
                className="object-contain object-left"
              />
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-10">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`text-base font-medium transition-all duration-300 hover:text-[#35B5AA] relative group ${textColor}`}
              >
                {link.name}
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#35B5AA] transition-all duration-300 group-hover:w-full"></span>
              </Link>
            ))}
          </div>

          {/* CTA Button */}
          <div className="hidden lg:flex items-center">
            <Link
              href="/randevu"
              style={{ padding: '10px 20px' }}
              className="bg-[#35B5AA] hover:bg-[#2a9a90] text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-300 text-base"
            >
              Randevu Al
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`lg:hidden p-2 sm:p-3 hover:text-[#35B5AA] transition-colors ${isMobileMenuOpen ? 'text-gray-700' : mobileButtonColor}`}
            aria-label="Menüyü aç/kapat"
          >
            <svg className="w-6 h-6 sm:w-7 sm:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
          <div className="lg:hidden mt-4 py-4 bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-gray-100 animate-fade-in-up max-h-[calc(100vh-6rem)] overflow-y-auto">
            <div className="flex flex-col gap-1 px-4 sm:px-6">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className="py-3 px-4 text-gray-700 hover:text-[#35B5AA] hover:bg-[#35B5AA]/5 rounded-xl transition-all font-medium text-base"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              <hr className="my-2 border-gray-100" />
              <Link
                href="/randevu"
                onClick={() => setIsMobileMenuOpen(false)}
                className="w-full bg-[#35B5AA] hover:bg-[#2a9a90] text-white font-semibold py-3 rounded-xl shadow-md transition-all text-center block"
              >
                Randevu Al
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
