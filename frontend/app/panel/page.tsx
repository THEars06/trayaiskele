"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { API_BASE } from "@/lib/api";

interface User {
  fullName?: string;
}

interface Appointment {
  id: string;
  name: string;
  phone: string;
  petName: string;
  service: string;
  date: string;
  time: string;
  status: string;
  createdAt: string;
}

interface Customer {
  id: string;
  fullName: string;
  pets: { id: string }[];
  _count?: { visits: number };
}

interface Pet {
  id: string;
  name: string;
  species: string;
  customer?: { fullName: string };
  vaccinations: { id: string; nextDate: string; name: string }[];
}

interface Vaccination {
  id: string;
  name: string;
  nextDate: string;
  petName?: string;
  customerName?: string;
}

export default function PanelPage() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    customers: 0,
    pets: 0,
    appointments: 0,
    appointmentsPending: 0,
    products: 0,
    productsLowStock: 0,
    visits: 0,
  });

  const [recentAppointments, setRecentAppointments] = useState<Appointment[]>([]);
  const [upcomingVaccinations, setUpcomingVaccinations] = useState<Vaccination[]>([]);
  const [recentCustomers, setRecentCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) setUser(JSON.parse(userData));

    const token = localStorage.getItem("token");
    const headers = { Authorization: `Bearer ${token}` };

    const load = async () => {
      try {
        const [appsRes, custsRes, prodsRes] = await Promise.all([
          fetch(`${API_BASE}/appointments`, { headers }).then(r => r.ok ? r.json() : []).catch(() => []),
          fetch(`${API_BASE}/customers?limit=100`, { headers }).then(r => r.ok ? r.json() : { items: [] }).catch(() => ({ items: [] })),
          fetch(`${API_BASE}/products?limit=10000`).then(r => r.ok ? r.json() : { items: [] }).catch(() => ({ items: [] })),
        ]);

        const apps: Appointment[] = Array.isArray(appsRes) ? appsRes : (appsRes?.items ?? []);
        const customers: Customer[] = Array.isArray(custsRes?.items) ? custsRes.items : (Array.isArray(custsRes) ? custsRes : []);
        const products = Array.isArray(prodsRes?.items) ? prodsRes.items : (Array.isArray(prodsRes) ? prodsRes : []);

        const totalPets = customers.reduce((s, c) => s + (c.pets?.length ?? 0), 0);
        const totalVisits = customers.reduce((s, c) => s + (c._count?.visits ?? 0), 0);
        const pending = apps.filter(a => a.status === 'pending').length;
        const lowStock = products.filter((p: { stock: number }) => p.stock > 0 && p.stock <= 5).length;

        setStats({
          customers: customers.length,
          pets: totalPets,
          appointments: apps.length,
          appointmentsPending: pending,
          products: products.length,
          productsLowStock: lowStock,
          visits: totalVisits,
        });

        setRecentAppointments(apps.slice(0, 6));
        setRecentCustomers(customers.slice(0, 5));

        // Yaklaşan aşılar - tüm pet'lerden çek
        const today = new Date();
        const allVaccs: Vaccination[] = [];
        for (const c of customers) {
          for (const pet of (c.pets ?? []) as Pet[]) {
            for (const v of (pet.vaccinations ?? [])) {
              if (v.nextDate) {
                const nd = new Date(v.nextDate);
                const diff = (nd.getTime() - today.getTime()) / (1000 * 60 * 60 * 24);
                if (diff >= -30 && diff <= 60) {
                  allVaccs.push({
                    id: v.id, name: v.name, nextDate: v.nextDate,
                    petName: pet.name, customerName: c.fullName,
                  });
                }
              }
            }
          }
        }
        allVaccs.sort((a, b) => new Date(a.nextDate).getTime() - new Date(b.nextDate).getTime());
        setUpcomingVaccinations(allVaccs.slice(0, 5));
      } catch (err) {
        console.error('Dashboard yükleme hatası', err);
      }
      setLoading(false);
    };

    load();
  }, []);

  const statCards = [
    {
      title: "Toplam Müşteri",
      value: stats.customers,
      sub: `${stats.pets} hayvan kayıtlı`,
      href: "/panel/customers",
      iconBg: "bg-[#35B5AA]/10",
      iconColor: "text-[#35B5AA]",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
      ),
    },
    {
      title: "Randevular",
      value: stats.appointments,
      sub: `${stats.appointmentsPending} bekleyen`,
      href: "/panel/appointments",
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
      ),
    },
    {
      title: "Toplam Muayene",
      value: stats.visits,
      sub: "klinik kayıtları",
      href: "/panel/customers",
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"/></svg>
      ),
    },
    {
      title: "Ürün Sayısı",
      value: stats.products,
      sub: stats.productsLowStock > 0 ? `${stats.productsLowStock} düşük stok` : "stoklar tam",
      subWarn: stats.productsLowStock > 0,
      href: "/panel/products",
      iconBg: "bg-amber-50",
      iconColor: "text-amber-600",
      icon: (
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
      ),
    },
  ];

  const quickLinks = [
    { label: "Müşteri Yönetimi", desc: "Pet sahipleri ve hayvanlar", href: "/panel/customers", color: "bg-[#35B5AA]" },
    { label: "Randevular", desc: "Tüm randevuları görüntüle", href: "/panel/appointments", color: "bg-blue-500" },
    { label: "Ürünler", desc: "Stok ve fiyat yönetimi", href: "/panel/products", color: "bg-amber-500" },
    { label: "Veteriner Hizmetleri", desc: "Hizmet türleri", href: "/panel/clinics", color: "bg-purple-500" },
    { label: "Markalar", desc: "Çalıştığınız markalar", href: "/panel/site/brands", color: "bg-pink-500" },
    { label: "Site Ayarları", desc: "Sayfa düzenleme", href: "/panel/homepage", color: "bg-gray-600" },
  ];

  const formatDate = (d: string) => {
    if (!d) return '—';
    try { return new Date(d).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }); }
    catch { return d; }
  };

  const daysUntil = (d: string) => {
    if (!d) return 0;
    const diff = (new Date(d).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24);
    return Math.round(diff);
  };

  return (
    <div className="p-6 lg:p-8">
      <div className="max-w-[1400px] mx-auto">

        {/* Hero / Hoş geldin */}
        <div className="bg-gradient-to-r from-[#35B5AA] to-[#2a9a90] rounded-3xl p-6 lg:p-8 mb-6 text-white relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
          <div className="absolute bottom-0 right-32 w-32 h-32 bg-white/5 rounded-full blur-xl" />
          <div className="relative">
            <p className="text-sm text-white/70 font-medium mb-1">
              {new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
            <h1 className="text-2xl lg:text-3xl font-bold mb-2">
              Hoş geldiniz, {user?.fullName ?? 'Veteriner'}
            </h1>
            <p className="text-white/80 text-sm lg:text-base">
              Klinik yönetim paneliniz. {stats.appointmentsPending > 0
                ? `Bugün ${stats.appointmentsPending} bekleyen randevu var.`
                : 'Tüm randevular işleniyor.'}
            </p>
          </div>
        </div>

        {/* Stat kartları */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {statCards.map((stat) => (
            <Link
              key={stat.title}
              href={stat.href}
              className="bg-white rounded-2xl p-5 border border-gray-100 hover:shadow-lg hover:border-[#35B5AA]/20 hover:-translate-y-0.5 transition-all duration-200 group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.iconBg} ${stat.iconColor} group-hover:scale-110 transition-transform`}>
                  {stat.icon}
                </div>
                <svg className="w-4 h-4 text-gray-300 group-hover:text-[#35B5AA] group-hover:translate-x-1 transition-all" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7"/></svg>
              </div>
              <p className="text-3xl font-bold text-gray-900">{loading ? '—' : stat.value}</p>
              <p className="text-xs text-gray-500 mt-1 font-medium">{stat.title}</p>
              <p className={`text-xs mt-2 font-semibold ${stat.subWarn ? 'text-amber-600' : 'text-gray-400'}`}>
                {stat.sub}
              </p>
            </Link>
          ))}
        </div>

        {/* İçerik gridi */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

          {/* Son randevular */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-1 h-5 bg-[#35B5AA] rounded-full" />
                <h2 className="font-bold text-gray-900">Son Randevular</h2>
              </div>
              <Link href="/panel/appointments" className="text-xs text-[#35B5AA] hover:underline font-semibold">Tümü →</Link>
            </div>
            <div className="divide-y divide-gray-100">
              {loading ? (
                <div className="p-12 text-center text-gray-400 text-sm">Yükleniyor...</div>
              ) : recentAppointments.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="w-12 h-12 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                  </div>
                  <p className="text-sm text-gray-500 font-medium">Henüz randevu yok</p>
                </div>
              ) : (
                recentAppointments.map(a => (
                  <div key={a.id} className="px-5 py-3 hover:bg-gray-50 transition-colors flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#35B5AA] to-[#2a9a90] flex items-center justify-center text-white font-bold flex-shrink-0">
                      {a.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 text-sm truncate">{a.name}</p>
                      <p className="text-xs text-gray-500 truncate">
                        {a.petName ? `${a.petName} • ` : ''}{a.service || 'Genel'}{a.phone ? ` • ${a.phone}` : ''}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      {a.date && (
                        <p className="text-xs text-gray-600 font-medium">{formatDate(a.date)} {a.time}</p>
                      )}
                      <span className={`inline-block mt-0.5 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${
                        a.status === 'completed' ? 'bg-green-50 text-green-600'
                        : a.status === 'cancelled' ? 'bg-red-50 text-red-600'
                        : a.status === 'confirmed' ? 'bg-blue-50 text-blue-600'
                        : 'bg-yellow-50 text-yellow-700'
                      }`}>
                        {a.status === 'completed' ? 'Tamamlandı'
                          : a.status === 'cancelled' ? 'İptal'
                          : a.status === 'confirmed' ? 'Onaylı'
                          : 'Bekliyor'}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Yaklaşan aşılar */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-1 h-5 bg-purple-500 rounded-full" />
                <h2 className="font-bold text-gray-900">Yaklaşan Aşılar</h2>
              </div>
            </div>
            <div className="divide-y divide-gray-100">
              {loading ? (
                <div className="p-10 text-center text-gray-400 text-sm">Yükleniyor...</div>
              ) : upcomingVaccinations.length === 0 ? (
                <div className="p-10 text-center">
                  <div className="w-12 h-12 mx-auto mb-3 bg-gray-100 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                  </div>
                  <p className="text-sm text-gray-500 font-medium">Yaklaşan aşı yok</p>
                </div>
              ) : (
                upcomingVaccinations.map(v => {
                  const days = daysUntil(v.nextDate);
                  const overdue = days < 0;
                  return (
                    <div key={v.id} className="px-5 py-3 hover:bg-gray-50 transition-colors">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold text-gray-800 text-sm truncate">{v.name}</p>
                          <p className="text-xs text-gray-500 truncate">{v.petName} • {v.customerName}</p>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-1 rounded-md whitespace-nowrap ${
                          overdue ? 'bg-red-50 text-red-600'
                            : days <= 7 ? 'bg-amber-50 text-amber-700'
                            : 'bg-blue-50 text-blue-600'
                        }`}>
                          {overdue ? `${Math.abs(days)} gün gecikti` : days === 0 ? 'Bugün' : `${days} gün`}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Hızlı erişim */}
        <div className="mt-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2.5">
            <span className="w-1 h-5 bg-[#35B5AA] rounded-full" />
            Hızlı Erişim
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {quickLinks.map(q => (
              <Link
                key={q.href}
                href={q.href}
                className="bg-white border border-gray-100 rounded-2xl p-4 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group"
              >
                <div className={`w-10 h-10 ${q.color} rounded-xl flex items-center justify-center text-white mb-3 group-hover:scale-110 transition-transform`}>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6"/></svg>
                </div>
                <p className="text-sm font-semibold text-gray-800 group-hover:text-[#35B5AA] transition-colors">{q.label}</p>
                <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{q.desc}</p>
              </Link>
            ))}
          </div>
        </div>

        {/* En son müşteriler */}
        {recentCustomers.length > 0 && (
          <div className="mt-6 bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-1 h-5 bg-[#35B5AA] rounded-full" />
                <h2 className="font-bold text-gray-900">Son Eklenen Müşteriler</h2>
              </div>
              <Link href="/panel/customers" className="text-xs text-[#35B5AA] hover:underline font-semibold">Tümü →</Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-gray-100">
              {recentCustomers.map(c => (
                <Link key={c.id} href={`/panel/customers/${c.id}`} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#35B5AA]/10 text-[#35B5AA] flex items-center justify-center font-bold flex-shrink-0">
                      {c.fullName.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-gray-800 text-sm truncate">{c.fullName}</p>
                      <p className="text-xs text-gray-500">{c.pets?.length ?? 0} hayvan</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
