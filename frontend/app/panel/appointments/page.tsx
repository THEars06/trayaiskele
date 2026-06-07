'use client';

import { useState, useEffect } from 'react';
import { API_BASE } from '@/lib/api';

const APPOINTMENTS_API = `${API_BASE}/appointments`;
const SETTINGS_API = `${API_BASE}/site-settings`;

const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  pending:   { label: 'Bekliyor',   cls: 'bg-yellow-50 text-yellow-700' },
  confirmed: { label: 'Onaylandı',  cls: 'bg-green-50 text-green-700'  },
  cancelled: { label: 'İptal',      cls: 'bg-red-50 text-red-600'      },
};

interface Appointment {
  id: string;
  name: string;
  phone: string;
  email: string;
  petName: string;
  petType: string;
  service: string;
  note: string;
  date: string;
  time: string;
  status: string;
  source: string;
  createdAt: string;
}

const EMPTY_FORM = {
  name: '', phone: '', email: '', petName: '', petType: '',
  service: '', note: '', date: '', time: '', status: 'pending',
};

const SERVICES = [
  'Veteriner Muayenesi', 'Aşılama', 'Tıraş & Bakım', 'Pet Otel',
  'Diş Temizliği', 'Kan Tahlili', 'Röntgen', 'Diğer',
];

const PET_TYPES = ['Köpek', 'Kedi', 'Kuş', 'Balık', 'Tavşan', 'Hamster', 'Diğer'];

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'list' | 'settings'>('list');

  // Form (yeni/düzenleme)
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);

  // Filtre
  const [filterStatus, setFilterStatus] = useState('all');
  const [search, setSearch] = useState('');

  // WP Ayarları
  const [wpPhone, setWpPhone] = useState('');
  const [wpWelcome, setWpWelcome] = useState('Merhaba! 👋 Size nasıl yardımcı olabiliriz? Bilgilerinizi bırakın, hemen dönelim.');
  const [callmebotKey, setCallmebotKey] = useState('');
  const [wpMessage, setWpMessage] = useState(
    'Yeni Randevu!\nAd: {name}\nTel: {phone}\nHizmet: {service}\nTarih: {date} {time}\nPet: {petName} ({petType})\nNot: {note}'
  );
  const [businessName, setBusinessName] = useState('PetTown');
  const [mapEmbed, setMapEmbed] = useState('');
  const [savingSettings, setSavingSettings] = useState(false);

  const headers = () => ({
    'Content-Type': 'application/json',
    Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
  });

  const fetchData = async () => {
    try {
      const [apptRes, settingsRes] = await Promise.all([
        fetch(APPOINTMENTS_API, { headers: headers() }),
        fetch(SETTINGS_API),
      ]);
      if (apptRes.ok) setAppointments(await apptRes.json());
      if (settingsRes.ok) {
        const settings: { key: string; value: string }[] = await settingsRes.json();
        const get = (k: string) => settings.find((s) => s.key === k)?.value ?? '';
        setWpPhone(get('wp_phone'));
        if (get('callmebot_apikey')) setCallmebotKey(get('callmebot_apikey'));
        if (get('wp_welcome_messages')) setWpWelcome(get('wp_welcome_messages'));
        if (get('wp_message')) setWpMessage(get('wp_message'));
        if (get('business_name')) setBusinessName(get('business_name'));
        if (get('map_embed')) setMapEmbed(get('map_embed'));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const openNew = () => {
    setEditId(null);
    setForm({ ...EMPTY_FORM });
    setShowForm(true);
  };

  const openEdit = (a: Appointment) => {
    setEditId(a.id);
    setForm({
      name: a.name, phone: a.phone, email: a.email, petName: a.petName,
      petType: a.petType, service: a.service, note: a.note,
      date: a.date, time: a.time, status: a.status,
    });
    setShowForm(true);
  };

  const saveForm = async () => {
    if (!form.name.trim() || !form.phone.trim()) return alert('Ad ve telefon zorunludur');
    setSaving(true);
    try {
      const url = editId ? `${APPOINTMENTS_API}/${editId}` : APPOINTMENTS_API;
      const method = editId ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers: headers(), body: JSON.stringify(form) });
      if (!res.ok) throw new Error();
      setShowForm(false);
      fetchData();
    } catch {
      alert('Kaydedilemedi');
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    await fetch(`${APPOINTMENTS_API}/${id}`, {
      method: 'PUT',
      headers: headers(),
      body: JSON.stringify({ status }),
    });
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  };

  const remove = async (id: string) => {
    if (!confirm('Bu randevu silinsin mi?')) return;
    await fetch(`${APPOINTMENTS_API}/${id}`, { method: 'DELETE', headers: headers() });
    setAppointments((prev) => prev.filter((a) => a.id !== id));
  };

  const saveSettings = async () => {
    setSavingSettings(true);
    try {
      const res = await fetch(SETTINGS_API, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify([
          { key: 'wp_phone', value: wpPhone },
          { key: 'business_name', value: businessName },
          { key: 'wp_welcome_messages', value: wpWelcome },
          { key: 'wp_message', value: wpMessage },
          { key: 'map_embed', value: mapEmbed },
        ]),
      });
      if (!res.ok) throw new Error();
      alert('Ayarlar kaydedildi');
    } catch {
      alert('Kaydedilemedi');
    } finally {
      setSavingSettings(false);
    }
  };

  const openWp = (a: Appointment) => {
    const phone = wpPhone.replace(/\D/g, '');
    const msg = wpMessage
      .replace('{name}', a.name)
      .replace('{phone}', a.phone)
      .replace('{date}', a.date || 'Belirtilmedi')
      .replace('{time}', a.time || 'Belirtilmedi')
      .replace('{service}', a.service || 'Belirtilmedi')
      .replace('{petName}', a.petName || '')
      .replace('{petType}', a.petType || '');
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const filtered = appointments.filter((a) => {
    if (filterStatus !== 'all' && a.status !== filterStatus) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        a.name.toLowerCase().includes(q) ||
        a.phone.includes(q) ||
        (a.petName || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  const counts = {
    all: appointments.length,
    pending: appointments.filter((a) => a.status === 'pending').length,
    confirmed: appointments.filter((a) => a.status === 'confirmed').length,
    cancelled: appointments.filter((a) => a.status === 'cancelled').length,
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#35B5AA]" />
    </div>
  );

  return (
    <div>
      {/* Başlık */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Randevu Yönetimi</h1>
          <p className="text-gray-500 mt-1">Gelen randevuları yönetin ve WhatsApp ile iletişime geçin</p>
        </div>
        {tab === 'list' && (
          <button
            onClick={openNew}
            className="bg-[var(--primary)] text-white px-5 py-2.5 rounded-xl font-medium hover:bg-[var(--primary-dark)] transition-colors flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Randevu Ekle
          </button>
        )}
      </div>

      {/* Özet Kartlar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {([['all','Toplam','gray'],['pending','Bekliyor','yellow'],['confirmed','Onaylandı','green'],['cancelled','İptal','red']] as const).map(([key, label, color]) => (
          <button
            key={key}
            onClick={() => { setFilterStatus(key); setTab('list'); }}
            className={`rounded-2xl p-4 text-left border transition-all ${filterStatus === key && tab === 'list' ? 'border-[var(--primary)] ring-2 ring-[var(--primary)]/20' : 'border-gray-100 bg-white hover:border-gray-200'}`}
          >
            <p className={`text-2xl font-bold ${color === 'yellow' ? 'text-yellow-600' : color === 'green' ? 'text-green-600' : color === 'red' ? 'text-red-500' : 'text-gray-800'}`}>{counts[key]}</p>
            <p className="text-sm text-gray-500 mt-1">{label}</p>
          </button>
        ))}
      </div>

      {/* Tab */}
      <div className="flex gap-2 mb-6">
        <button onClick={() => setTab('list')} className={`px-6 py-2.5 rounded-xl font-medium transition-colors ${tab === 'list' ? 'bg-[var(--primary)] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Randevular</button>
        <button onClick={() => setTab('settings')} className={`px-6 py-2.5 rounded-xl font-medium transition-colors ${tab === 'settings' ? 'bg-[var(--primary)] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>WhatsApp Ayarları</button>
      </div>

      {tab === 'settings' ? (
        /* ─── WhatsApp Ayarları ─── */
        <div className="bg-white rounded-2xl border border-gray-100 p-8 max-w-2xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">WhatsApp Entegrasyonu</h2>
              <p className="text-sm text-gray-500">Randevular bu numaraya iletilir</p>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">İşletme Adı <span className="text-gray-400 font-normal">(WP widget başlığında görünür)</span></label>
              <input
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="PetTown"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">WhatsApp Numarası <span className="text-gray-400 font-normal">(Ülke koduyla: 905551234567)</span></label>
              <input
                value={wpPhone}
                onChange={(e) => setWpPhone(e.target.value)}
                placeholder="905551234567"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Widget Karşılama Mesajları
                <span className="text-gray-400 font-normal ml-2">(Her satır ayrı bir balon olarak görünür)</span>
              </label>
              <textarea
                value={wpWelcome}
                onChange={(e) => setWpWelcome(e.target.value)}
                rows={4}
                placeholder={'Merhaba! 👋 Size nasıl yardımcı olabiliriz?\nBilgilerinizi bırakın, hemen dönelim.'}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none resize-none"
              />
              <p className="text-xs text-gray-400 mt-1">Her satır = ayrı baloncuk. Enter ile yeni satır ekle.</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Randevu Mesaj Şablonu
                <span className="text-gray-400 font-normal ml-2">({`{name} {phone} {date} {time} {service} {petName} {petType} {note}`})</span>
              </label>
              <textarea
                value={wpMessage}
                onChange={(e) => setWpMessage(e.target.value)}
                rows={5}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none resize-none"
              />
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-600">
              <p className="font-medium mb-1">Mesaj Önizleme:</p>
              <p className="whitespace-pre-wrap text-gray-700">{wpMessage.replace('{name}','Ahmet Yılmaz').replace('{phone}','0555 123 45 67').replace('{date}','02.05.2026').replace('{time}','14:30').replace('{service}','Veteriner Muayenesi').replace('{petName}','Boncuk').replace('{petType}','Kedi').replace('{note}','Mesajım burada')}</p>
            </div>

            {/* Harita */}
            <div className="border-t border-gray-100 pt-5">
              <label className="block text-sm font-medium text-gray-700 mb-1">Google Maps Embed URL <span className="text-gray-400 font-normal">(iletişim sayfasındaki harita)</span></label>
              <p className="text-xs text-gray-400 mb-2">
                Google Maps → İşyeri ara → Paylaş → Haritayı göm → iframe src değerini buraya yapıştır
              </p>
              <input
                value={mapEmbed}
                onChange={(e) => setMapEmbed(e.target.value)}
                placeholder="https://www.google.com/maps/embed?pb=..."
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none"
              />
              {mapEmbed && (
                <div className="mt-3 rounded-xl overflow-hidden border border-gray-200">
                  <iframe src={mapEmbed} width="100%" height="200" style={{ border: 0 }} loading="lazy" />
                </div>
              )}
            </div>

            <button
              onClick={saveSettings}
              disabled={savingSettings}
              className="w-full bg-green-600 text-white py-3 rounded-xl font-medium hover:bg-green-700 disabled:opacity-50 transition-colors"
            >
              {savingSettings ? 'Kaydediliyor...' : 'Tüm Ayarları Kaydet'}
            </button>
          </div>
        </div>
      ) : (
        /* ─── Randevu Listesi ─── */
        <div className="space-y-4">
          {/* Arama */}
          <div className="bg-white rounded-2xl border border-gray-100 px-4 py-3 flex gap-3">
            <div className="relative flex-1">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" /></svg>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="İsim, telefon veya pet adı ara..."
                className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-[var(--primary)] outline-none"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none"
            >
              <option value="all">Tüm Durumlar</option>
              <option value="pending">Bekliyor</option>
              <option value="confirmed">Onaylandı</option>
              <option value="cancelled">İptal</option>
            </select>
          </div>

          {/* Tablo */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 border-b border-gray-100 text-gray-600">
                  <tr>
                    <th className="px-4 py-3 font-medium">Kişi</th>
                    <th className="px-4 py-3 font-medium">Pet</th>
                    <th className="px-4 py-3 font-medium">Hizmet</th>
                    <th className="px-4 py-3 font-medium">Tarih / Saat</th>
                    <th className="px-4 py-3 font-medium">Kaynak</th>
                    <th className="px-4 py-3 font-medium">Durum</th>
                    <th className="px-4 py-3 font-medium text-right">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filtered.map((a) => {
                    const st = STATUS_LABELS[a.status] ?? STATUS_LABELS.pending;
                    return (
                      <tr key={a.id} className="hover:bg-gray-50/60 transition-colors">
                        <td className="px-4 py-3">
                          <p className="font-medium text-gray-900">{a.name}</p>
                          <p className="text-xs text-gray-400">{a.phone}</p>
                          {a.email && <p className="text-xs text-gray-400">{a.email}</p>}
                        </td>
                        <td className="px-4 py-3">
                          {a.petName ? (
                            <>
                              <p className="text-gray-800">{a.petName}</p>
                              <p className="text-xs text-gray-400">{a.petType}</p>
                            </>
                          ) : <span className="text-gray-300">—</span>}
                        </td>
                        <td className="px-4 py-3 text-gray-600">{a.service || '—'}</td>
                        <td className="px-4 py-3 text-gray-600 whitespace-nowrap">
                          {a.date ? `${a.date}${a.time ? ` · ${a.time}` : ''}` : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex px-2 py-0.5 rounded-md text-xs font-medium ${a.source === 'web' ? 'bg-blue-50 text-blue-600' : 'bg-gray-100 text-gray-500'}`}>
                            {a.source === 'web' ? 'Web' : 'Panel'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={a.status}
                            onChange={(e) => updateStatus(a.id, e.target.value)}
                            className={`text-xs font-medium px-2 py-1 rounded-lg border-0 outline-none cursor-pointer ${st.cls}`}
                          >
                            <option value="pending">Bekliyor</option>
                            <option value="confirmed">Onaylandı</option>
                            <option value="cancelled">İptal</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                          {wpPhone && (
                            <button
                              onClick={() => openWp(a)}
                              title="WhatsApp'ta aç"
                              className="inline-flex items-center gap-1 text-xs text-green-600 hover:text-green-800 font-medium"
                            >
                              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                              WP
                            </button>
                          )}
                          <button onClick={() => openEdit(a)} className="text-xs text-blue-600 hover:text-blue-800 font-medium">Düzenle</button>
                          <button onClick={() => remove(a.id)} className="text-xs text-red-500 hover:text-red-700 font-medium">Sil</button>
                        </td>
                      </tr>
                    );
                  })}
                  {filtered.length === 0 && (
                    <tr><td colSpan={7} className="px-4 py-12 text-center text-gray-400">Randevu bulunamadı.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ─── Randevu Form Modalı ─── */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
              <h2 className="text-lg font-semibold text-gray-900">{editId ? 'Randevu Düzenle' : 'Yeni Randevu'}</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="px-6 py-5 grid grid-cols-2 gap-4">
              {([
                ['name','Ad Soyad','text',true],
                ['phone','Telefon','tel',true],
                ['email','E-posta','email',false],
                ['date','Tarih','date',false],
                ['time','Saat','time',false],
              ] as [keyof typeof EMPTY_FORM, string, string, boolean][]).map(([field, label, type, req]) => (
                <div key={field} className={field === 'name' || field === 'email' ? 'col-span-2' : ''}>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}{req && <span className="text-red-400 ml-1">*</span>}</label>
                  <input
                    type={type}
                    value={form[field]}
                    onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none"
                  />
                </div>
              ))}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Pet Adı</label>
                <input
                  value={form.petName}
                  onChange={(e) => setForm((f) => ({ ...f, petName: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Pet Türü</label>
                <select
                  value={form.petType}
                  onChange={(e) => setForm((f) => ({ ...f, petType: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none"
                >
                  <option value="">Seçin</option>
                  {PET_TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Hizmet</label>
                <select
                  value={form.service}
                  onChange={(e) => setForm((f) => ({ ...f, service: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none"
                >
                  <option value="">Seçin</option>
                  {SERVICES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Durum</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none"
                >
                  <option value="pending">Bekliyor</option>
                  <option value="confirmed">Onaylandı</option>
                  <option value="cancelled">İptal</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Not</label>
                <textarea
                  value={form.note}
                  onChange={(e) => setForm((f) => ({ ...f, note: e.target.value }))}
                  rows={3}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-[var(--primary)] outline-none resize-none"
                />
              </div>
            </div>
            <div className="flex gap-3 px-6 py-5 border-t border-gray-100">
              <button onClick={() => setShowForm(false)} className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl font-medium hover:bg-gray-50 transition-colors">İptal</button>
              <button onClick={saveForm} disabled={saving} className="flex-1 bg-[var(--primary)] text-white py-3 rounded-xl font-medium hover:bg-[var(--primary-dark)] disabled:opacity-50 transition-colors">
                {saving ? 'Kaydediliyor...' : 'Kaydet'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
