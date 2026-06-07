'use client';

import { useState, useEffect } from 'react';
import { API_BASE, getImageSrc } from '@/lib/api';

interface TeamMember {
  id: string;
  name: string;
  role: string;
  specialty: string;
  image: string;
  order: number;
  isActive: boolean;
}

const Team = () => {
  const [team, setTeam] = useState<TeamMember[]>([]);

  useEffect(() => {
    fetch(`${API_BASE}/team`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) setTeam(data);
        else setTeam([]);
      })
      .catch(() => setTeam([]));
  }, []);

  const displayTeam = team
    .filter(member => member.isActive !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .slice(0, 4);

  return (
    <section id="team" className="section bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="text-center mb-10 sm:mb-12 lg:mb-16">
          <span className="inline-block px-3 sm:px-4 py-1.5 sm:py-2 bg-[#35B5AA]/10 text-[#35B5AA] font-semibold rounded-full text-xs sm:text-sm mb-3 sm:mb-4">
            EKİBİMİZ
          </span>
          <h2 className="section-title">
            Uzman <span className="gradient-text">Veteriner Kadromuz</span>
          </h2>
          <p className="section-subtitle mt-3 sm:mt-4">
            Deneyimli ve güler yüzlü ekibimizle tanışın
          </p>
        </div>

        {/* Team Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 lg:gap-8">
          {displayTeam.length === 0 ? (
            <div className="col-span-full text-center text-gray-500">Henüz ekip üyesi eklenmedi.</div>
          ) : (
            displayTeam.map((member, index) => {
              const imgSrc = member.image ? getImageSrc(member.image) : '';
              return (
                <div
                  key={index}
                  className="group relative bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100"
                >
                  {imgSrc ? (
                    <img src={imgSrc} alt={member.name} className="w-full h-48 sm:h-56 object-cover" />
                  ) : (
                    <div className="w-full h-48 sm:h-56 bg-gray-100 flex items-center justify-center text-4xl font-bold text-gray-400">
                      {member.name.charAt(0)}
                    </div>
                  )}

                  <div className="p-4 sm:p-6 text-center">
                    <h3 className="text-base sm:text-lg font-bold text-gray-800 mb-1 group-hover:text-[#35B5AA] transition-colors break-words">
                      {member.name}
                    </h3>
                    <p className="text-[#35B5AA] font-medium text-sm mb-2 break-words">{member.role}</p>
                    <p className="text-gray-500 text-sm break-words">{member.specialty}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Join Team CTA */}
        <div className="mt-12 sm:mt-16 bg-gradient-to-r from-[#35B5AA] to-[#2a9a90] rounded-2xl sm:rounded-3xl p-6 sm:p-10 lg:p-12 text-center text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 sm:w-64 h-48 sm:h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
          <div className="absolute bottom-0 left-0 w-36 sm:w-48 h-36 sm:h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2"></div>
          
          <div className="relative z-10">
            <h3 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4">Ekibimize Katılın!</h3>
            <p className="text-sm sm:text-base text-white/80 max-w-lg mx-auto mb-6 sm:mb-8 px-2">
              Hayvan sevgisiyle dolu, dinamik ekibimizde yer almak ister misiniz?
            </p>
            <button className="bg-white text-[#35B5AA] px-6 sm:px-8 py-3 sm:py-4 rounded-full font-semibold hover:shadow-xl transition-all hover:-translate-y-1 text-sm sm:text-base">
              Kariyer Fırsatları
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Team;
