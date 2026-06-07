'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { API_BASE } from '@/lib/api';

type ContactKeys =
  | 'phone' | 'phone2' | 'email' | 'email2'
  | 'address'
  | 'mondayHours' | 'tuesdayHours' | 'wednesdayHours' | 'thursdayHours' | 'fridayHours'
  | 'saturdayHours' | 'sundayHours'
  | 'whatsapp' | 'instagram' | 'facebook' | 'twitter'
  | 'mapEmbed';

type ServiceItem = { id: string; title: string; order: number; isActive?: boolean };

const FALLBACK_CONTACT = {
  address: 'Kadıköy, İstanbul',
  phone: '+90 500 123 45 67',
  email: 'info@pettown.com',
  whatsapp: '+90 500 123 45 67',
  facebook: '',
  instagram: '',
  twitter: '',
  brandText: 'Evcil dostlarınızın sağlığı ve mutluluğu için profesyonel hizmet sunuyoruz.',
};

const FALLBACK_SERVICES: ServiceItem[] = [
  { id: '1', title: 'Genel Muayene', order: 1, isActive: true },
  { id: '2', title: 'Aşılama', order: 2, isActive: true },
  { id: '3', title: 'Cerrahi', order: 3, isActive: true },
  { id: '4', title: 'Diş Bakımı', order: 4, isActive: true },
  { id: '5', title: 'Acil Servis', order: 5, isActive: true },
];

const Footer = () => {
  const [contact, setContact] = useState<Record<string, string>>({});
  const [services, setServices] = useState<ServiceItem[]>([]);

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/contact-info`).then(res => res.json()).catch(() => []),
      fetch(`${API_BASE}/services`).then(res => res.json()).catch(() => []),
    ]).then(([contactData, servicesData]) => {
      if (Array.isArray(contactData)) {
        const map: Record<string, string> = {};
        contactData.forEach((item: any) => { map[item.key] = item.value; });
        setContact(map);
      }
      if (Array.isArray(servicesData) && servicesData.length > 0) {
        setServices(servicesData);
      }
    }).catch(() => {});
  }, []);

  const showContact = (contact['footer.showContact'] ?? 'true') !== 'false';
  const showServices = (contact['footer.showServices'] ?? 'true') !== 'false';

  const selectedServiceIds = useMemo(
    () => (contact['footer.services'] || '').split(',').map(id => id.trim()).filter(Boolean),
    [contact],
  );

  const activeServices = useMemo(() => {
    const list = (services.length ? services : FALLBACK_SERVICES).filter(s => s.isActive !== false);
    return list.sort((a, b) => a.order - b.order);
  }, [services]);

  const footerServices = useMemo(() => {
    if (!showServices) return [];
    if (selectedServiceIds.length === 0) return activeServices.slice(0, 5);
    const selected = activeServices.filter(s => selectedServiceIds.includes(s.id));
    return (selected.length ? selected : activeServices).slice(0, 5);
  }, [activeServices, selectedServiceIds, showServices]);

  const showField = (key: ContactKeys) => (contact[`footer.show.${key}`] ?? 'true') !== 'false';

  const contactAddress = showField('address') ? (contact.address || FALLBACK_CONTACT.address) : '';
  const contactPhone = showField('phone') ? (contact.phone || FALLBACK_CONTACT.phone) : '';
  const contactPhone2 = showField('phone2') ? (contact.phone2 || '') : '';
  const contactEmail = showField('email') ? (contact.email || FALLBACK_CONTACT.email) : '';
  const contactEmail2 = showField('email2') ? (contact.email2 || '') : '';
  const contactWhatsapp = showField('whatsapp') ? (contact.whatsapp || FALLBACK_CONTACT.whatsapp) : '';
  const instagram = showField('instagram') ? (contact.instagram || FALLBACK_CONTACT.instagram) : '';
  const facebook = showField('facebook') ? (contact.facebook || FALLBACK_CONTACT.facebook) : '';
  const twitter = showField('twitter') ? (contact.twitter || FALLBACK_CONTACT.twitter) : '';
  const brandText = contact['footer.brandText'] || FALLBACK_CONTACT.brandText;

  const contactEmailPrimary = contactEmail || contactEmail2;

  const telHref = (value: string) => `tel:${value.replace(/\s+/g, '')}`;
  const mailHref = (value: string) => `mailto:${value}`;

  const currentYear = new Date().getFullYear();

  const columnCount = 2 + (showServices ? 1 : 0) + (showContact ? 1 : 0);
  const gridCols = columnCount >= 4 ? 'lg:grid-cols-4' : columnCount === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-2';

  return (
    <footer className="bg-gradient-to-br from-[#35B5AA] to-[#2a9a90] mt-0">
      <div className="container mx-auto px-4 sm:px-6 lg:px-16 py-10 sm:py-12 lg:py-14">
        {/* Main Footer Content */}
        <div className="max-w-7xl mx-auto">
          <div className={`grid grid-cols-1 sm:grid-cols-2 ${gridCols} gap-8 sm:gap-10 lg:gap-20 mb-10 sm:mb-12`}>
            {/* Brand Column */}
            <div className="pr-0 sm:pr-4">
              <Link href="/" className="inline-flex items-center mb-4">
                <div className="relative w-14 h-14 sm:w-16 sm:h-16">
                  <Image
                    src="/wetlogo-Photoroom.png"
                    alt="Pet Town Logo"
                    fill
                    className="object-contain brightness-0 invert"
                  />
                </div>
                <div className="relative h-12 w-32 sm:h-14 sm:w-40 -ml-8 sm:-ml-10">
                  <Image
                    src="/vetİsmi-Photoroom.png"
                    alt="Pet Town"
                    fill
                    className="object-contain brightness-0 invert"
                  />
                </div>
              </Link>
              <p className="text-white/90 leading-loose mb-6 sm:mb-8 text-sm sm:text-base pr-0 sm:pr-4">
                {brandText}
              </p>
              <div className="flex gap-3 sm:gap-4">
                {facebook && (
                  <a href={facebook} className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white text-white hover:text-[#35B5AA] flex items-center justify-center transition-all duration-300" aria-label="Facebook">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                  </a>
                )}
                {instagram && (
                  <a href={instagram} className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white text-white hover:text-[#35B5AA] flex items-center justify-center transition-all duration-300" aria-label="Instagram">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
                  </a>
                )}
                {twitter && (
                  <a href={twitter} className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white text-white hover:text-[#35B5AA] flex items-center justify-center transition-all duration-300" aria-label="Twitter">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                  </a>
                )}
              </div>
            </div>

            {/* Quick Links */}
            <div className="sm:px-4">
              <h4 className="font-bold text-white mb-4 sm:mb-6 lg:mb-8 text-base sm:text-lg">Hızlı Linkler</h4>
              <ul className="space-y-2 sm:space-y-3 lg:space-y-4">
                <li><a href="#" className="text-sm sm:text-base text-white/80 hover:text-white transition-colors block py-1">Ana Sayfa</a></li>
                <li><a href="#about" className="text-sm sm:text-base text-white/80 hover:text-white transition-colors block py-1">Hakkımızda</a></li>
                <li><a href="#blog" className="text-sm sm:text-base text-white/80 hover:text-white transition-colors block py-1">Blog</a></li>
                <li><a href="#faq" className="text-sm sm:text-base text-white/80 hover:text-white transition-colors block py-1">SSS</a></li>
                <li><a href="#contact" className="text-sm sm:text-base text-white/80 hover:text-white transition-colors block py-1">İletişim</a></li>
              </ul>
            </div>

            {/* Services */}
            {showServices && footerServices.length > 0 && (
              <div className="sm:px-4">
                <h4 className="font-bold text-white mb-4 sm:mb-6 lg:mb-8 text-base sm:text-lg">Hizmetlerimiz</h4>
                <ul className="space-y-2 sm:space-y-3 lg:space-y-4">
                  {footerServices.map(service => (
                    <li key={service.id}><Link href="/services" className="text-sm sm:text-base text-white/80 hover:text-white transition-colors block py-1 break-words">{service.title}</Link></li>
                  ))}
                </ul>
              </div>
            )}

            {/* Contact */}
            {showContact && (
              <div className="sm:px-4">
                <h4 className="font-bold text-white mb-4 sm:mb-6 lg:mb-8 text-base sm:text-lg">İletişim</h4>
                <ul className="space-y-3 sm:space-y-4 lg:space-y-5">
                  <li className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-white flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="text-sm sm:text-base text-white/80 whitespace-pre-line break-words min-w-0">{contactAddress}</span>
                  </li>
                  {(contactPhone || contactPhone2 || contactWhatsapp) && (
                    <li className="flex items-start gap-3">
                      <svg className="w-5 h-5 text-white flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      <div className="text-sm sm:text-base text-white/80 space-y-1 min-w-0">
                        {contactPhone && <a href={telHref(contactPhone)} className="hover:text-white transition-colors block break-all">{contactPhone}</a>}
                        {contactPhone2 && <a href={telHref(contactPhone2)} className="hover:text-white transition-colors block break-all">{contactPhone2}</a>}
                        {contactWhatsapp && <a href={telHref(contactWhatsapp)} className="hover:text-white transition-colors block break-all">WhatsApp: {contactWhatsapp}</a>}
                      </div>
                    </li>
                  )}
                  {contactEmailPrimary && (
                    <li className="flex items-start gap-3">
                      <svg className="w-5 h-5 text-white flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <a href={mailHref(contactEmailPrimary)} className="text-sm sm:text-base text-white/80 hover:text-white transition-colors break-all min-w-0">{contactEmailPrimary}</a>
                    </li>
                  )}
                </ul>
              </div>
            )}
          </div>

          {/* Bottom Bar */}
          <div className="border-t border-white/20 pt-6 sm:pt-8 mt-4">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 sm:gap-6 text-center md:text-left">
              <p className="text-sm sm:text-base text-white/70 py-2">
                © {currentYear} Pet Town Veteriner Kliniği. Tüm hakları saklıdır.
              </p>
              <div className="flex flex-wrap justify-center gap-3 sm:gap-6 lg:gap-10">
                <a href="#" className="text-xs sm:text-sm lg:text-base text-white/70 hover:text-white transition-colors py-1 sm:py-2">Gizlilik Politikası</a>
                <a href="#" className="text-xs sm:text-sm lg:text-base text-white/70 hover:text-white transition-colors py-1 sm:py-2">Kullanım Şartları</a>
                <a href="#" className="text-xs sm:text-sm lg:text-base text-white/70 hover:text-white transition-colors py-1 sm:py-2">Çerez Politikası</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
