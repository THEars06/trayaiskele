'use client';

import { useEffect, useState } from 'react';
import { API_BASE, getImageSrc } from '@/lib/api';

interface TeamMember {
  id?: string;
  name: string;
  role: string;
  specialty: string;
  bio?: string;
  education?: string;
  image?: string;
  order?: number;
  isActive?: boolean;
}

export default function Ekibimiz() {
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [heading, setHeading] = useState('Uzman Veteriner Kadromuz');
  const [subheading, setSubheading] = useState('Deneyimli ve güler yüzlü ekibimiz, evcil dostlarınıza en iyi bakımı sağlamak için burada.');

  useEffect(() => {
    fetch(`${API_BASE}/team`)
      .then(res => res.json())
      .then((data: TeamMember[]) => {
        if (Array.isArray(data) && data.length > 0) setTeam(data);
        else setTeam([]);
      })
      .catch(() => setTeam([]));

    // Hero texts from contact-info (editable via panel contact settings)
    fetch(`${API_BASE}/contact-info`)
      .then(res => res.json())
      .then((data: any[]) => {
        if (Array.isArray(data)) {
          const map: Record<string, string> = {};
          data.forEach((item: any) => { if (item?.key) map[item.key] = item.value; });
          if (map['team.title']) setHeading(map['team.title']);
          if (map['team.subtitle']) setSubheading(map['team.subtitle']);
        }
      })
      .catch(() => {});
  }, []);

  const orderedTeam = team
    .filter(m => m.isActive !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <div className="bg-gray-200 min-h-screen">
      {/* Hero Section */}
      <section className="py-12 sm:py-16 lg:py-20 bg-gray-200 -mt-20 lg:-mt-24 pt-24 sm:pt-28 lg:pt-32">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto">
            <span className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 bg-[#35B5AA]/10 text-[#35B5AA] font-semibold rounded-full text-xs sm:text-sm mb-3 sm:mb-4">
              EKİBİMİZ
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4 sm:mb-6 break-words">
              {heading}
            </h1>
            <p className="text-base sm:text-lg text-gray-600 leading-relaxed">
              {subheading}
            </p>
          </div>
        </div>
      </section>

      {/* Team Grid */}
      <section className="py-12 sm:py-16 lg:py-20 pb-20 sm:pb-24 lg:pb-28 bg-gray-200">
        <div className="container mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
            {orderedTeam.length === 0 ? (
              <div className="col-span-full text-center text-gray-500">Henüz ekip üyesi eklenmedi.</div>
            ) : (
              orderedTeam.map(member => {
                const imgSrc = member.image ? getImageSrc(member.image) : '';
                const initials = member.name.split(' ').map(n => n[0]).join('');

                return (
                  <div
                    key={member.id ?? member.name}
                    className="bg-white rounded-2xl sm:rounded-3xl overflow-hidden hover:shadow-xl transition-all duration-300 group border border-gray-100"
                  >
                    {imgSrc ? (
                      <img src={imgSrc} alt={member.name} className="w-full h-48 sm:h-56 object-cover" />
                    ) : (
                      <div className="w-full h-48 sm:h-56 bg-gray-100 flex items-center justify-center text-4xl font-bold text-gray-400">
                        {initials}
                      </div>
                    )}
                    
                    <div className="p-4 sm:p-6">
                      <h3 className="text-lg sm:text-xl font-bold text-gray-800 group-hover:text-[#35B5AA] transition-colors break-words">
                        {member.name}
                      </h3>
                      <p className="text-[#35B5AA] font-medium mb-2 text-sm sm:text-base break-words">{member.role}
                      </p>
                      <p className="text-gray-500 text-sm mb-3 sm:mb-4 break-words">{member.specialty}
                      </p>
                      {member.bio && <p className="text-gray-600 text-sm mb-3 sm:mb-4 break-words">{member.bio}</p>}
                      {member.education && <p className="text-gray-400 text-xs mb-3 sm:mb-4 break-words">{member.education}</p>}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

    </div>
  );
}
