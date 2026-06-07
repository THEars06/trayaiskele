'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { API_BASE, getImageSrc } from '@/lib/api';
import { useHeroItem } from '@/lib/useHeroItem';
import PageHeroMedia from '../components/PageHeroMedia';

interface RoomType {
  id?: string;
  name: string;
  description: string;
  detail?: string;
  features: string[];
  gallery?: string[];
  coverImage?: string;
  price: string;
  period: string;
  popular?: boolean;
  order?: number;
  isActive?: boolean;
}

interface PageContent {
  title: string;
  subtitle: string;
}

const DEFAULT_CONTENT: PageContent = {
  title: 'Konforlu Konaklama Seçenekleri',
  subtitle: 'Her bütçeye uygun, konforlu ve güvenli konaklama seçenekleri sunuyoruz.',
};

const fallbackRooms: RoomType[] = [
  {
    name: 'Standart Oda',
    description: 'Küçük ve orta boy dostlarınız için konforlu konaklama',
    features: ['Günlük temizlik', 'Premium mama', '2 öğün yemek', 'Bahçe gezintisi'],
    price: '₺350',
    period: 'gece',
  },
  {
    name: 'Deluxe Suite',
    description: 'Ekstra alan ve özel ilgi isteyen dostlarınız için',
    features: ['Özel oyun alanı', 'Kamera izleme', 'Kişisel bakıcı', 'Günde 3 gezinti'],
    price: '₺550',
    period: 'gece',
    popular: true,
  },
  {
    name: 'VIP Villa',
    description: 'En seçkin konaklama deneyimi',
    features: ['Özel villa', '24 saat kamera', 'Spa & bakım', 'Veteriner kontrolü'],
    price: '₺850',
    period: 'gece',
  },
];

const normalizeList = (value?: string | string[]) => {
  if (Array.isArray(value)) return value.filter(Boolean).map((f) => f.trim()).filter(Boolean);
  if (typeof value === 'string') return value.split(/[\n,]/).map((f) => f.trim()).filter(Boolean);
  return [];
};

export default function PetHotel() {
  const { bgImage: heroImage } = useHeroItem('/pethotel');
  const [rooms, setRooms] = useState<RoomType[]>(fallbackRooms);
  const [content, setContent] = useState<PageContent>(DEFAULT_CONTENT);

  useEffect(() => {
    Promise.all([
      fetch(`${API_BASE}/hotel-rooms`).then((res) => res.json()).catch(() => []),
      fetch(`${API_BASE}/contact-info`).then((res) => res.json()).catch(() => []),
    ])
      .then(([roomsData, contactData]) => {
        if (Array.isArray(contactData)) {
          const map: Record<string, string> = {};
          contactData.forEach((item: any) => { map[item.key] = item.value; });
          setContent({
            title: map['hotel.title'] || DEFAULT_CONTENT.title,
            subtitle: map['hotel.subtitle'] || DEFAULT_CONTENT.subtitle,
          });
        }

        if (!Array.isArray(roomsData)) return;
        const normalized: RoomType[] = roomsData
          .filter((room: any) => room && room.isActive !== false)
          .sort((a: any, b: any) => (a?.order ?? 0) - (b?.order ?? 0))
          .map((room: any) => ({
            ...room,
            features: normalizeList(room.features),
            gallery: normalizeList(room.gallery),
          }));
        if (normalized.length > 0) setRooms(normalized);
      })
      .catch(() => {});
  }, []);

  return (
    <>
      {/* Hero Section */}
      <section className="relative h-[55vh] sm:h-[60vh] min-h-[360px] sm:min-h-[400px] flex items-center overflow-hidden -mt-20 lg:-mt-24 pt-20 lg:pt-24">
        <div className="absolute inset-0">
          <PageHeroMedia src={heroImage} alt="Pet Hotel" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-transparent"></div>
        </div>
        
        <div className="container mx-auto px-4 sm:px-6 relative z-10">
          <div className="max-w-2xl">
            <span className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 bg-[#35B5AA]/20 text-[#35B5AA] font-semibold rounded-full text-xs sm:text-sm mb-3 sm:mb-4 backdrop-blur-sm border border-[#35B5AA]/30">
              PET HOTEL
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 sm:mb-6 leading-tight">
              5 Yıldızlı
              <span className="text-[#35B5AA]"> Pet Otel</span>
            </h1>
            <p className="text-base sm:text-lg text-white/80 mb-6 sm:mb-8 leading-relaxed">
              Tatilinizde veya iş seyahatlerinizde evcil dostlarınız bizimle güvende. 
              7/24 profesyonel bakım ve sevgi dolu ortam.
            </p>
            <div className="flex flex-wrap gap-3 sm:gap-4">
              <a href="#rooms" className="bg-[#35B5AA] text-white px-5 sm:px-8 py-3 sm:py-4 rounded-full font-semibold hover:bg-[#2a9a90] transition-all hover:-translate-y-1 shadow-lg text-sm sm:text-base">
                Odaları İncele
              </a>
              <Link href="/randevu" className="bg-white/10 backdrop-blur-sm text-white px-5 sm:px-8 py-3 sm:py-4 rounded-full font-semibold border border-white/30 hover:bg-white/20 transition-all text-sm sm:text-base">
                Rezervasyon Yap
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Room Types */}
      <section id="rooms" className="py-12 sm:py-16 lg:py-20 bg-gray-50">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center mb-10 sm:mb-12 lg:mb-16">
            <span className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 bg-[#35B5AA]/10 text-[#35B5AA] font-semibold rounded-full text-xs sm:text-sm mb-3 sm:mb-4">
              ODA TİPLERİ
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 mb-3 sm:mb-4">{content.title}</h2>
            <p className="text-sm sm:text-base text-gray-600 max-w-2xl mx-auto">{content.subtitle}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
            {rooms.map((room, index) => (
              <div
                key={index}
                className={`bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 lg:p-8 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 relative ${
                  room.popular ? 'ring-2 ring-[#35B5AA]' : ''
                }`}
              >
                {room.popular && (
                  <span className="absolute -top-3 sm:-top-4 left-1/2 -translate-x-1/2 bg-[#35B5AA] text-white text-xs sm:text-sm font-semibold px-3 sm:px-4 py-1 rounded-full whitespace-nowrap">
                    En Popüler
                  </span>
                )}

                {room.coverImage && (
                  <div className="relative w-full h-36 sm:h-40 rounded-xl sm:rounded-2xl overflow-hidden mb-4 sm:mb-6">
                    <Image src={getImageSrc(room.coverImage)} alt={room.name} fill className="object-cover" sizes="(min-width: 1024px) 320px, 100vw" />
                  </div>
                )}

                {room.gallery && room.gallery.length > 0 && (
                  <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-2 mb-4 sm:mb-6 -mx-1 px-1">
                    {room.gallery.map((img, idx) => (
                      <div key={idx} className="relative w-20 h-14 sm:w-24 sm:h-16 rounded-lg overflow-hidden flex-shrink-0 border border-gray-100">
                        <Image src={getImageSrc(img)} alt={`${room.name} galeri ${idx + 1}`} fill className="object-cover" sizes="96px" />
                      </div>
                    ))}
                  </div>
                )}

                <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-[#35B5AA] to-[#2a9a90] rounded-xl sm:rounded-2xl flex items-center justify-center text-white font-bold text-xl sm:text-2xl mb-4 sm:mb-6 mx-auto">
                  {index + 1}
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-gray-800 text-center mb-2 break-words">{room.name}</h3>
                <p className="text-sm sm:text-base text-gray-600 text-center mb-3 sm:mb-4 break-words">{room.description}</p>
                {room.detail && <p className="text-xs sm:text-sm text-gray-500 text-center mb-4 sm:mb-6 whitespace-pre-line break-words">{room.detail}</p>}
                
                <ul className="space-y-2 sm:space-y-3 mb-6 sm:mb-8">
                  {room.features.map((feature, fIndex) => (
                    <li key={fIndex} className="flex items-start gap-3 text-sm sm:text-base text-gray-600">
                      <svg className="w-5 h-5 text-[#35B5AA] flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      <span className="break-words min-w-0">{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="text-center mb-4 sm:mb-6">
                  <span className="text-3xl sm:text-4xl font-bold text-[#35B5AA]">{room.price}</span>
                  <span className="text-sm sm:text-base text-gray-500">/{room.period}</span>
                </div>

                <Link href="/randevu" className={`block text-center w-full py-3 sm:py-4 rounded-xl font-semibold transition-all text-sm sm:text-base ${
                  room.popular 
                    ? 'bg-[#35B5AA] text-white hover:bg-[#2a9a90]' 
                    : 'bg-gray-100 text-gray-800 hover:bg-[#35B5AA] hover:text-white'
                }`}>
                  Rezervasyon Yap
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
