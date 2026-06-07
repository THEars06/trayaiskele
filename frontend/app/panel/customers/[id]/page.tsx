'use client';

import { useState, useEffect, useCallback, use as usePromise } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { API_BASE, UPLOAD_API, getImageSrc } from '@/lib/api';

interface Vaccination {
  id: string;
  name: string;
  date: string;
  nextDate: string;
  veterinary: string;
  batchNo: string;
  note: string;
}

interface Visit {
  id: string;
  date: string;
  reason: string;
  diagnosis: string;
  treatment: string;
  medications: string;
  weight: string;
  temperature: string;
  cost: string;
  veterinary: string;
  nextVisit: string;
  note: string;
  petId: string;
  pet?: { id: string; name: string };
}

interface Pet {
  id: string;
  name: string;
  species: string;
  breed: string;
  gender: string;
  birthDate: string;
  weight: string;
  color: string;
  microchip: string;
  note: string;
  image: string;
  vaccinations: Vaccination[];
  _count?: { visits: number };
}

interface Customer {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  address: string;
  note: string;
  createdAt: string;
  pets: Pet[];
  visits: Visit[];
}

const SPECIES = ['kedi', 'köpek', 'kuş', 'balık', 'tavşan', 'kemirgen', 'sürüngen', 'diğer'];
const GENDER = ['Erkek', 'Dişi'];

export default function CustomerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = usePromise(params);
  const router = useRouter();

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'pets' | 'visits' | 'vaccinations'>('pets');

  // Pet form
  const [showPetForm, setShowPetForm] = useState(false);
  const [editPet, setEditPet] = useState<Pet | null>(null);
  const [petForm, setPetForm] = useState({
    name: '', species: '', breed: '', gender: '', birthDate: '', weight: '', color: '', microchip: '', note: '', image: '',
  });
  const [uploading, setUploading] = useState(false);

  // Visit form
  const [showVisitForm, setShowVisitForm] = useState(false);
  const [editVisit, setEditVisit] = useState<Visit | null>(null);
  const [visitForm, setVisitForm] = useState({
    petId: '', date: '', reason: '', diagnosis: '', treatment: '', medications: '',
    weight: '', temperature: '', cost: '', veterinary: '', nextVisit: '', note: '',
  });

  // Vaccination form
  const [showVaccForm, setShowVaccForm] = useState(false);
  const [editVacc, setEditVacc] = useState<Vaccination | null>(null);
  const [vaccForm, setVaccForm] = useState({
    petId: '', name: '', date: '', nextDate: '', veterinary: '', batchNo: '', note: '',
  });

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/customers/${id}`, { headers });
      if (!res.ok) throw new Error('Bulunamadı');
      const data = await res.json();
      setCustomer(data);
    } catch {
      setCustomer(null);
    }
    setLoading(false);
  }, [id]);

  useEffect(() => { fetchData(); }, [fetchData]);

  // ───── Pet ─────
  const openNewPet = () => {
    setEditPet(null);
    setPetForm({ name: '', species: '', breed: '', gender: '', birthDate: '', weight: '', color: '', microchip: '', note: '', image: '' });
    setShowPetForm(true);
  };
  const openEditPet = (p: Pet) => {
    setEditPet(p);
    setPetForm({
      name: p.name, species: p.species, breed: p.breed, gender: p.gender,
      birthDate: p.birthDate, weight: p.weight, color: p.color,
      microchip: p.microchip, note: p.note, image: p.image,
    });
    setShowPetForm(true);
  };
  const submitPet = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...petForm, customerId: id };
    if (editPet) {
      await fetch(`${API_BASE}/customers/pets/${editPet.id}`, { method: 'PATCH', headers, body: JSON.stringify(payload) });
    } else {
      await fetch(`${API_BASE}/customers/pets`, { method: 'POST', headers, body: JSON.stringify(payload) });
    }
    setShowPetForm(false);
    fetchData();
  };
  const removePet = async (pid: string) => {
    if (!confirm('Bu hayvanı tüm geçmişiyle birlikte silmek istiyor musunuz?')) return;
    await fetch(`${API_BASE}/customers/pets/${pid}`, { method: 'DELETE', headers });
    fetchData();
  };

  const uploadImage = async (file: File) => {
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await fetch(UPLOAD_API, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd });
      const data = await res.json();
      const path = data.url ?? data.path;
      if (path) setPetForm(f => ({ ...f, image: path }));
    } finally {
      setUploading(false);
    }
  };

  // ───── Visit ─────
  const openNewVisit = (petId?: string) => {
    setEditVisit(null);
    setVisitForm({
      petId: petId ?? (customer?.pets[0]?.id ?? ''),
      date: new Date().toISOString().slice(0, 10),
      reason: '', diagnosis: '', treatment: '', medications: '',
      weight: '', temperature: '', cost: '', veterinary: '', nextVisit: '', note: '',
    });
    setShowVisitForm(true);
  };
  const openEditVisit = (v: Visit) => {
    setEditVisit(v);
    setVisitForm({
      petId: v.petId, date: v.date, reason: v.reason, diagnosis: v.diagnosis,
      treatment: v.treatment, medications: v.medications, weight: v.weight,
      temperature: v.temperature, cost: v.cost, veterinary: v.veterinary,
      nextVisit: v.nextVisit, note: v.note,
    });
    setShowVisitForm(true);
  };
  const submitVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...visitForm, customerId: id };
    if (editVisit) {
      await fetch(`${API_BASE}/customers/visits/${editVisit.id}`, { method: 'PATCH', headers, body: JSON.stringify(payload) });
    } else {
      await fetch(`${API_BASE}/customers/visits`, { method: 'POST', headers, body: JSON.stringify(payload) });
    }
    setShowVisitForm(false);
    fetchData();
  };
  const removeVisit = async (vid: string) => {
    if (!confirm('Bu ziyaret kaydını silmek istiyor musunuz?')) return;
    await fetch(`${API_BASE}/customers/visits/${vid}`, { method: 'DELETE', headers });
    fetchData();
  };

  // ───── Vaccination ─────
  const openNewVacc = (petId?: string) => {
    setEditVacc(null);
    setVaccForm({
      petId: petId ?? (customer?.pets[0]?.id ?? ''),
      name: '', date: new Date().toISOString().slice(0, 10),
      nextDate: '', veterinary: '', batchNo: '', note: '',
    });
    setShowVaccForm(true);
  };
  const openEditVacc = (v: Vaccination, petId: string) => {
    setEditVacc(v);
    setVaccForm({
      petId, name: v.name, date: v.date, nextDate: v.nextDate,
      veterinary: v.veterinary, batchNo: v.batchNo, note: v.note,
    });
    setShowVaccForm(true);
  };
  const submitVacc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editVacc) {
      await fetch(`${API_BASE}/customers/vaccinations/${editVacc.id}`, { method: 'PATCH', headers, body: JSON.stringify(vaccForm) });
    } else {
      await fetch(`${API_BASE}/customers/vaccinations`, { method: 'POST', headers, body: JSON.stringify(vaccForm) });
    }
    setShowVaccForm(false);
    fetchData();
  };
  const removeVacc = async (vid: string) => {
    if (!confirm('Bu aşı kaydını silmek istiyor musunuz?')) return;
    await fetch(`${API_BASE}/customers/vaccinations/${vid}`, { method: 'DELETE', headers });
    fetchData();
  };

  if (loading) {
    return (
      <div className="p-6 lg:p-8 flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-2 border-gray-200 border-t-[var(--primary)]" />
          <p className="text-sm text-gray-400">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="p-6 lg:p-8 text-center">
        <p className="text-5xl mb-3">😕</p>
        <h1 className="text-xl font-bold text-gray-800 mb-2">Müşteri Bulunamadı</h1>
        <Link href="/panel/customers" className="inline-block mt-3 px-5 py-2.5 bg-[var(--primary)] text-white text-sm font-semibold rounded-xl">Listeye Dön</Link>
      </div>
    );
  }

  const allVaccinations = customer.pets.flatMap(p => p.vaccinations.map(v => ({ ...v, petId: p.id, petName: p.name })));

  const getSpeciesIcon = (s: string) => {
    if (s === 'kedi') return '🐱';
    if (s === 'köpek') return '🐶';
    if (s === 'kuş') return '🐦';
    if (s === 'balık') return '🐟';
    if (s === 'tavşan') return '🐰';
    return '🐾';
  };

  return (
    <div className="p-6 lg:p-8">
      <div className="max-w-[1400px] mx-auto">

        {/* Geri */}
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-[var(--primary)] mb-4 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
          Müşterilere Dön
        </button>

        {/* Müşteri kartı */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[var(--primary)] to-[var(--primary)]/70 flex items-center justify-center text-white text-2xl font-bold shadow-md">
                {customer.fullName.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{customer.fullName}</h1>
                <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 mt-1">
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                    {customer.phone}
                  </span>
                  {customer.email && (
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                      {customer.email}
                    </span>
                  )}
                </div>
                {customer.address && <p className="text-sm text-gray-400 mt-1">📍 {customer.address}</p>}
              </div>
            </div>
            <div className="flex gap-2">
              <a
                href={`https://wa.me/${customer.phone.replace(/\D/g, '')}`}
                target="_blank"
                className="px-4 py-2.5 bg-[#25D366] hover:bg-[#1ea951] text-white text-sm font-semibold rounded-xl transition-colors flex items-center gap-1.5"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163a11.867 11.867 0 01-1.587-5.946C.16 5.335 5.495 0 12.05 0a11.817 11.817 0 018.413 3.488 11.824 11.824 0 013.48 8.413c-.003 6.557-5.338 11.892-11.893 11.892a11.9 11.9 0 01-5.688-1.448L.057 24zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884a9.86 9.86 0 001.51 5.26l-.999 3.648 3.978-1.607z"/></svg>
                WhatsApp
              </a>
              <a
                href={`tel:${customer.phone}`}
                className="px-4 py-2.5 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-xl transition-colors flex items-center gap-1.5"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>
                Ara
              </a>
            </div>
          </div>
          {customer.note && (
            <div className="mt-4 pt-4 border-t border-gray-100 bg-yellow-50 -mx-6 px-6 py-3 -mb-6 rounded-b-2xl">
              <p className="text-xs font-semibold text-yellow-700 mb-1">📌 Not</p>
              <p className="text-sm text-yellow-900">{customer.note}</p>
            </div>
          )}
        </div>

        {/* Stat kartları */}
        <div className="grid grid-cols-3 gap-4 mb-5">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1">Hayvan</p>
            <p className="text-2xl font-bold text-gray-900">{customer.pets.length}</p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1">Ziyaret</p>
            <p className="text-2xl font-bold text-gray-900">{customer.visits.length}</p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1">Aşı</p>
            <p className="text-2xl font-bold text-gray-900">{allVaccinations.length}</p>
          </div>
        </div>

        {/* Tablar */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="flex border-b border-gray-100">
            <button
              onClick={() => setTab('pets')}
              className={`flex-1 px-5 py-4 text-sm font-semibold transition-colors ${tab === 'pets' ? 'text-[var(--primary)] border-b-2 border-[var(--primary)] bg-[var(--primary)]/5' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              🐾 Hayvanlar ({customer.pets.length})
            </button>
            <button
              onClick={() => setTab('visits')}
              className={`flex-1 px-5 py-4 text-sm font-semibold transition-colors ${tab === 'visits' ? 'text-[var(--primary)] border-b-2 border-[var(--primary)] bg-[var(--primary)]/5' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              🩺 Ziyaretler ({customer.visits.length})
            </button>
            <button
              onClick={() => setTab('vaccinations')}
              className={`flex-1 px-5 py-4 text-sm font-semibold transition-colors ${tab === 'vaccinations' ? 'text-[var(--primary)] border-b-2 border-[var(--primary)] bg-[var(--primary)]/5' : 'text-gray-500 hover:bg-gray-50'}`}
            >
              💉 Aşılar ({allVaccinations.length})
            </button>
          </div>

          <div className="p-5">

            {/* ─── PETS TAB ─── */}
            {tab === 'pets' && (
              <div>
                <div className="flex justify-end mb-4">
                  <button onClick={openNewPet} className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--primary)] text-white text-sm font-semibold rounded-xl hover:opacity-90">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4"/></svg>
                    Yeni Hayvan
                  </button>
                </div>
                {customer.pets.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-4xl mb-3">🐾</p>
                    <p className="text-gray-500 font-medium">Henüz hayvan kaydı yok</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {customer.pets.map(p => (
                      <div key={p.id} className="border border-gray-100 rounded-2xl overflow-hidden hover:shadow-md transition-shadow">
                        <div className="relative h-32 bg-gradient-to-br from-gray-50 to-gray-100">
                          {p.image ? (
                            <Image src={getImageSrc(p.image)} alt={p.name} fill className="object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-5xl">{getSpeciesIcon(p.species)}</div>
                          )}
                        </div>
                        <div className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h3 className="font-bold text-gray-900 text-base">{p.name}</h3>
                              <p className="text-xs text-gray-500 capitalize">{p.species}{p.breed && ` • ${p.breed}`}</p>
                            </div>
                            <div className="flex gap-1">
                              <button onClick={() => openEditPet(p)} className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-gray-100 rounded-lg">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                              </button>
                              <button onClick={() => removePet(p.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-gray-100 rounded-lg">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                              </button>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5 text-xs">
                            {p.gender && <div className="bg-gray-50 px-2 py-1 rounded"><span className="text-gray-400">Cinsiyet:</span> <span className="font-medium text-gray-700">{p.gender}</span></div>}
                            {p.weight && <div className="bg-gray-50 px-2 py-1 rounded"><span className="text-gray-400">Kilo:</span> <span className="font-medium text-gray-700">{p.weight}</span></div>}
                            {p.birthDate && <div className="bg-gray-50 px-2 py-1 rounded col-span-2"><span className="text-gray-400">Doğum:</span> <span className="font-medium text-gray-700">{p.birthDate}</span></div>}
                            {p.color && <div className="bg-gray-50 px-2 py-1 rounded"><span className="text-gray-400">Renk:</span> <span className="font-medium text-gray-700">{p.color}</span></div>}
                            {p.microchip && <div className="bg-gray-50 px-2 py-1 rounded col-span-2 truncate"><span className="text-gray-400">Çip:</span> <span className="font-medium text-gray-700">{p.microchip}</span></div>}
                          </div>
                          <div className="flex gap-2 mt-3">
                            <button onClick={() => openNewVisit(p.id)} className="flex-1 text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 font-semibold py-1.5 rounded-lg transition-colors">+ Ziyaret</button>
                            <button onClick={() => openNewVacc(p.id)} className="flex-1 text-xs bg-purple-50 text-purple-600 hover:bg-purple-100 font-semibold py-1.5 rounded-lg transition-colors">+ Aşı</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ─── VISITS TAB ─── */}
            {tab === 'visits' && (
              <div>
                <div className="flex justify-end mb-4">
                  <button
                    onClick={() => openNewVisit()}
                    disabled={customer.pets.length === 0}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--primary)] text-white text-sm font-semibold rounded-xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4"/></svg>
                    Yeni Ziyaret
                  </button>
                </div>
                {customer.visits.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-4xl mb-3">🩺</p>
                    <p className="text-gray-500 font-medium">Henüz ziyaret kaydı yok</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {customer.visits.map(v => (
                      <div key={v.id} className="border border-gray-100 rounded-xl p-4 hover:bg-gray-50 transition-colors">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex flex-col items-center justify-center">
                              <span className="text-lg font-bold leading-none">{v.date.slice(8, 10)}</span>
                              <span className="text-[9px] uppercase">{v.date.slice(5, 7) === '01' ? 'Oca' : v.date.slice(5, 7) === '02' ? 'Şub' : v.date.slice(5, 7) === '03' ? 'Mar' : v.date.slice(5, 7) === '04' ? 'Nis' : v.date.slice(5, 7) === '05' ? 'May' : v.date.slice(5, 7) === '06' ? 'Haz' : v.date.slice(5, 7) === '07' ? 'Tem' : v.date.slice(5, 7) === '08' ? 'Ağu' : v.date.slice(5, 7) === '09' ? 'Eyl' : v.date.slice(5, 7) === '10' ? 'Eki' : v.date.slice(5, 7) === '11' ? 'Kas' : 'Ara'}</span>
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">{v.reason || 'Ziyaret'}</p>
                              <p className="text-xs text-gray-500">
                                🐾 {v.pet?.name ?? customer.pets.find(p => p.id === v.petId)?.name ?? '?'}
                                {v.veterinary && ` • ${v.veterinary}`}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            <button onClick={() => openEditVisit(v)} className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-white rounded-lg">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                            </button>
                            <button onClick={() => removeVisit(v.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-white rounded-lg">
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                            </button>
                          </div>
                        </div>
                        {(v.diagnosis || v.treatment) && (
                          <div className="mt-3 pl-15 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                            {v.diagnosis && <div className="bg-white border border-gray-100 px-3 py-2 rounded-lg"><p className="text-gray-400 text-[10px] uppercase font-semibold mb-0.5">Teşhis</p><p className="text-gray-700">{v.diagnosis}</p></div>}
                            {v.treatment && <div className="bg-white border border-gray-100 px-3 py-2 rounded-lg"><p className="text-gray-400 text-[10px] uppercase font-semibold mb-0.5">Tedavi</p><p className="text-gray-700">{v.treatment}</p></div>}
                            {v.medications && <div className="bg-white border border-gray-100 px-3 py-2 rounded-lg"><p className="text-gray-400 text-[10px] uppercase font-semibold mb-0.5">İlaçlar</p><p className="text-gray-700">{v.medications}</p></div>}
                            {v.note && <div className="bg-white border border-gray-100 px-3 py-2 rounded-lg"><p className="text-gray-400 text-[10px] uppercase font-semibold mb-0.5">Not</p><p className="text-gray-700">{v.note}</p></div>}
                          </div>
                        )}
                        <div className="flex flex-wrap gap-2 mt-2 text-[10px]">
                          {v.weight && <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded">⚖️ {v.weight}</span>}
                          {v.temperature && <span className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded">🌡️ {v.temperature}</span>}
                          {v.cost && <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded font-semibold">💰 {v.cost}</span>}
                          {v.nextVisit && <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded">📅 Sonraki: {v.nextVisit}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ─── VACCINATIONS TAB ─── */}
            {tab === 'vaccinations' && (
              <div>
                <div className="flex justify-end mb-4">
                  <button
                    onClick={() => openNewVacc()}
                    disabled={customer.pets.length === 0}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[var(--primary)] text-white text-sm font-semibold rounded-xl hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4"/></svg>
                    Yeni Aşı
                  </button>
                </div>
                {allVaccinations.length === 0 ? (
                  <div className="text-center py-12">
                    <p className="text-4xl mb-3">💉</p>
                    <p className="text-gray-500 font-medium">Henüz aşı kaydı yok</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500 font-semibold text-left">
                          <th className="px-4 py-2.5">Aşı</th>
                          <th className="px-4 py-2.5">Hayvan</th>
                          <th className="px-4 py-2.5">Tarih</th>
                          <th className="px-4 py-2.5">Sonraki</th>
                          <th className="px-4 py-2.5">Veteriner</th>
                          <th className="px-4 py-2.5 text-right">İşlem</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {allVaccinations.map(v => (
                          <tr key={v.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3">
                              <p className="font-semibold text-gray-800">{v.name}</p>
                              {v.batchNo && <p className="text-xs text-gray-400">Lot: {v.batchNo}</p>}
                            </td>
                            <td className="px-4 py-3">{v.petName}</td>
                            <td className="px-4 py-3 text-gray-600">{v.date}</td>
                            <td className="px-4 py-3">
                              {v.nextDate ? (
                                <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                                  new Date(v.nextDate) < new Date() ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'
                                }`}>{v.nextDate}</span>
                              ) : <span className="text-gray-300">—</span>}
                            </td>
                            <td className="px-4 py-3 text-gray-600">{v.veterinary || '—'}</td>
                            <td className="px-4 py-3">
                              <div className="flex justify-end gap-1">
                                <button onClick={() => openEditVacc(v, v.petId)} className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-gray-100 rounded-lg">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                                </button>
                                <button onClick={() => removeVacc(v.id)} className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-gray-100 rounded-lg">
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

          </div>
        </div>

        {/* ───── PET FORM ───── */}
        {showPetForm && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowPetForm(false)}>
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
                <h2 className="text-lg font-bold text-gray-900">{editPet ? 'Hayvanı Düzenle' : 'Yeni Hayvan'}</h2>
                <button onClick={() => setShowPetForm(false)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
              </div>
              <form onSubmit={submitPet} className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Fotoğraf</label>
                    <div className="flex items-center gap-3">
                      {petForm.image && (
                        <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-gray-100">
                          <Image src={getImageSrc(petForm.image)} alt="" fill className="object-cover" />
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={e => e.target.files?.[0] && uploadImage(e.target.files[0])}
                        className="text-sm"
                      />
                      {uploading && <span className="text-xs text-gray-400">Yükleniyor...</span>}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">İsim <span className="text-red-500">*</span></label>
                    <input required value={petForm.name} onChange={e => setPetForm({ ...petForm, name: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Tür</label>
                    <select value={petForm.species} onChange={e => setPetForm({ ...petForm, species: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none">
                      <option value="">Seçin...</option>
                      {SPECIES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Cins</label>
                    <input value={petForm.breed} onChange={e => setPetForm({ ...petForm, breed: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" placeholder="Örn: British Shorthair" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Cinsiyet</label>
                    <select value={petForm.gender} onChange={e => setPetForm({ ...petForm, gender: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none">
                      <option value="">Seçin...</option>
                      {GENDER.map(g => <option key={g} value={g}>{g}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Doğum Tarihi</label>
                    <input type="date" value={petForm.birthDate} onChange={e => setPetForm({ ...petForm, birthDate: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Kilo</label>
                    <input value={petForm.weight} onChange={e => setPetForm({ ...petForm, weight: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" placeholder="Örn: 4.5 kg" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Renk</label>
                    <input value={petForm.color} onChange={e => setPetForm({ ...petForm, color: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" placeholder="Örn: Sarı" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Mikroçip Numarası</label>
                    <input value={petForm.microchip} onChange={e => setPetForm({ ...petForm, microchip: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Not</label>
                    <textarea value={petForm.note} onChange={e => setPetForm({ ...petForm, note: e.target.value })} rows={3} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none resize-none" placeholder="Alerji, özel durum, vb..." />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                  <button type="button" onClick={() => setShowPetForm(false)} className="px-5 py-2.5 text-sm text-gray-600 hover:bg-gray-100 rounded-xl">İptal</button>
                  <button type="submit" className="px-5 py-2.5 text-sm bg-[var(--primary)] text-white font-semibold rounded-xl hover:opacity-90">{editPet ? 'Güncelle' : 'Kaydet'}</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ───── VISIT FORM ───── */}
        {showVisitForm && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowVisitForm(false)}>
            <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
                <h2 className="text-lg font-bold text-gray-900">{editVisit ? 'Ziyareti Düzenle' : 'Yeni Ziyaret'}</h2>
                <button onClick={() => setShowVisitForm(false)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
              </div>
              <form onSubmit={submitVisit} className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Hayvan <span className="text-red-500">*</span></label>
                    <select required value={visitForm.petId} onChange={e => setVisitForm({ ...visitForm, petId: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none">
                      <option value="">Seçin...</option>
                      {customer.pets.map(p => <option key={p.id} value={p.id}>{p.name} ({p.species})</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Tarih <span className="text-red-500">*</span></label>
                    <input type="date" required value={visitForm.date} onChange={e => setVisitForm({ ...visitForm, date: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Geliş Sebebi</label>
                    <input value={visitForm.reason} onChange={e => setVisitForm({ ...visitForm, reason: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" placeholder="Örn: Kontrol, kusma, halsizlik..." />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Teşhis</label>
                    <textarea value={visitForm.diagnosis} onChange={e => setVisitForm({ ...visitForm, diagnosis: e.target.value })} rows={2} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none resize-none" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Tedavi</label>
                    <textarea value={visitForm.treatment} onChange={e => setVisitForm({ ...visitForm, treatment: e.target.value })} rows={2} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none resize-none" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Reçete / İlaçlar</label>
                    <textarea value={visitForm.medications} onChange={e => setVisitForm({ ...visitForm, medications: e.target.value })} rows={2} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none resize-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Kilo</label>
                    <input value={visitForm.weight} onChange={e => setVisitForm({ ...visitForm, weight: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" placeholder="Örn: 4.5 kg" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Sıcaklık</label>
                    <input value={visitForm.temperature} onChange={e => setVisitForm({ ...visitForm, temperature: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" placeholder="Örn: 38.5°C" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Veteriner</label>
                    <input value={visitForm.veterinary} onChange={e => setVisitForm({ ...visitForm, veterinary: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Ücret</label>
                    <input value={visitForm.cost} onChange={e => setVisitForm({ ...visitForm, cost: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" placeholder="Örn: ₺500" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Sonraki Kontrol Tarihi</label>
                    <input type="date" value={visitForm.nextVisit} onChange={e => setVisitForm({ ...visitForm, nextVisit: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Not</label>
                    <textarea value={visitForm.note} onChange={e => setVisitForm({ ...visitForm, note: e.target.value })} rows={2} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none resize-none" />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                  <button type="button" onClick={() => setShowVisitForm(false)} className="px-5 py-2.5 text-sm text-gray-600 hover:bg-gray-100 rounded-xl">İptal</button>
                  <button type="submit" className="px-5 py-2.5 text-sm bg-[var(--primary)] text-white font-semibold rounded-xl hover:opacity-90">{editVisit ? 'Güncelle' : 'Kaydet'}</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* ───── VACCINATION FORM ───── */}
        {showVaccForm && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setShowVaccForm(false)}>
            <div className="bg-white rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white">
                <h2 className="text-lg font-bold text-gray-900">{editVacc ? 'Aşıyı Düzenle' : 'Yeni Aşı'}</h2>
                <button onClick={() => setShowVaccForm(false)} className="text-gray-400 hover:text-gray-600 text-2xl leading-none">×</button>
              </div>
              <form onSubmit={submitVacc} className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Hayvan <span className="text-red-500">*</span></label>
                    <select required value={vaccForm.petId} onChange={e => setVaccForm({ ...vaccForm, petId: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none">
                      <option value="">Seçin...</option>
                      {customer.pets.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Aşı Adı <span className="text-red-500">*</span></label>
                    <input required value={vaccForm.name} onChange={e => setVaccForm({ ...vaccForm, name: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" placeholder="Örn: Karma Aşı, Kuduz, vb." />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Yapılış Tarihi <span className="text-red-500">*</span></label>
                    <input type="date" required value={vaccForm.date} onChange={e => setVaccForm({ ...vaccForm, date: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Sonraki Tarih</label>
                    <input type="date" value={vaccForm.nextDate} onChange={e => setVaccForm({ ...vaccForm, nextDate: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Veteriner</label>
                    <input value={vaccForm.veterinary} onChange={e => setVaccForm({ ...vaccForm, veterinary: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Lot / Seri No</label>
                    <input value={vaccForm.batchNo} onChange={e => setVaccForm({ ...vaccForm, batchNo: e.target.value })} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-gray-600 mb-1.5">Not</label>
                    <textarea value={vaccForm.note} onChange={e => setVaccForm({ ...vaccForm, note: e.target.value })} rows={2} className="w-full px-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none resize-none" />
                  </div>
                </div>
                <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
                  <button type="button" onClick={() => setShowVaccForm(false)} className="px-5 py-2.5 text-sm text-gray-600 hover:bg-gray-100 rounded-xl">İptal</button>
                  <button type="submit" className="px-5 py-2.5 text-sm bg-[var(--primary)] text-white font-semibold rounded-xl hover:opacity-90">{editVacc ? 'Güncelle' : 'Kaydet'}</button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
