"use client";

import { useEffect, useState } from "react";
import { API_BASE } from '@/lib/api';

interface HomeSection {
  id: string;
  component: string;
  title: string;
  order: number;
  isActive: boolean;
}

const AVAILABLE_COMPONENTS = [
  { value: "Hero", label: "Hero Vitrin" },
  { value: "Services", label: "Sistemler & Hizmetler" },
  { value: "Calculator", label: "İskele Hesaplama" },
  { value: "About", label: "Kurumsal / Hakkımızda" },
  { value: "Faq", label: "Sıkça Sorulan Sorular" },
  { value: "Testimonials", label: "Referans & Yorumlar" },
  { value: "Contact", label: "Teklif & İletişim" },
];

export default function HomepageManagement() {
  const [sections, setSections] = useState<HomeSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);

  const API = `${API_BASE}/home-sections`;
  const getToken = () => localStorage.getItem("token") || "";
  const headers = () => ({
    "Content-Type": "application/json",
    Authorization: `Bearer ${getToken()}`,
  });

  const fetchSections = async () => {
    try {
      const res = await fetch(API, { headers: { Authorization: `Bearer ${getToken()}` } });
      const data = await res.json();
      setSections(Array.isArray(data) ? data : []);
    } catch { /* empty */ } finally { setLoading(false); }
  };

  useEffect(() => { fetchSections(); }, []);

  // Eksik bolumleri toplu ekle
  const missingComponents = AVAILABLE_COMPONENTS.filter(
    (c) => !sections.find((s) => s.component === c.value)
  );

  const addAllMissing = async () => {
    if (missingComponents.length === 0) return;
    setSaving(true);
    for (let i = 0; i < missingComponents.length; i++) {
      const c = missingComponents[i];
      await fetch(API, {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({
          component: c.value,
          title: c.label,
          order: sections.length + i + 1,
          isActive: true,
        }),
      });
    }
    await fetchSections();
    setSaving(false);
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    await fetch(`${API}/${id}`, {
      method: "PUT",
      headers: headers(),
      body: JSON.stringify({ isActive: !isActive }),
    });
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isActive: !isActive } : s))
    );
  };

  const reorderList = (list: HomeSection[], startIndex: number, endIndex: number) => {
    const result = [...list];
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    return result.map((item, idx) => ({ ...item, order: idx + 1 }));
  };

  const persistReorder = async (reordered: HomeSection[]) => {
    await fetch(`${API}/reorder`, {
      method: "PUT",
      headers: headers(),
      body: JSON.stringify({ sections: reordered.map((s) => ({ id: s.id, order: s.order })) }),
    });
  };

  const moveSection = async (index: number, direction: "up" | "down") => {
    const arr = [...sections];
    const target = direction === "up" ? index - 1 : index + 1;
    if (target < 0 || target >= arr.length) return;
    [arr[index], arr[target]] = [arr[target], arr[index]];
    const reordered = arr.map((s, i) => ({ ...s, order: i + 1 }));
    setSections(reordered);
    await persistReorder(reordered);
  };

  const handleDrop = async (dropIndex: number) => {
    if (dragIndex === null) return;
    const reordered = reorderList(sections, dragIndex, dropIndex);
    setDragIndex(null);
    setDragOverIndex(null);
    setSections(reordered);
    await persistReorder(reordered);
  };

  const handleDragEnd = () => {
    setDragIndex(null);
    setDragOverIndex(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#D91E26]"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ana Sayfa Yonetimi</h1>
          <p className="text-gray-500 mt-1">Bolum siralamasini ve gorunurlugunu yonetin</p>
        </div>
        {missingComponents.length > 0 && (
          <button
            onClick={addAllMissing}
            disabled={saving}
            className="flex items-center gap-2 px-5 py-2.5 bg-[#D91E26] text-white rounded-xl hover:bg-[#B2151C] transition-colors font-medium text-sm disabled:opacity-50"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            {saving ? "Ekleniyor..." : `Eksik Bolumleri Ekle (${missingComponents.length})`}
          </button>
        )}
      </div>

      {/* Eksik bolumler bilgisi */}
      {missingComponents.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 flex items-start gap-3">
          <svg className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.34 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <div>
            <p className="text-sm font-medium text-amber-800">Eksik bolumler var</p>
            <p className="text-xs text-amber-600 mt-1">
              {missingComponents.map((c) => c.label).join(", ")} — butona tiklayarak toplu ekleyebilirsiniz.
            </p>
          </div>
        </div>
      )}

      {/* Section Listesi */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
          <div className="col-span-1">Sira</div>
          <div className="col-span-3">Komponent</div>
          <div className="col-span-3">Baslik</div>
          <div className="col-span-2">Durum</div>
          <div className="col-span-3 text-right">Islemler</div>
        </div>

        {sections.map((section, index) => (
          <div
            key={section.id}
            draggable
            onDragStart={() => setDragIndex(index)}
            onDragEnter={() => dragIndex !== null && dragIndex !== index && setDragOverIndex(index)}
            onDragOver={(e) => { e.preventDefault(); dragIndex !== null && dragOverIndex !== index && setDragOverIndex(index); }}
            onDrop={() => handleDrop(index)}
            onDragEnd={handleDragEnd}
            className={`grid grid-cols-12 gap-4 px-6 py-4 items-center border-b border-gray-50 last:border-0 transition-opacity ${!section.isActive ? "opacity-40" : ""
              } ${dragIndex === index ? "ring-2 ring-[#D91E26]/50" : ""} ${dragOverIndex === index && dragIndex !== null && dragIndex !== index ? "bg-[#D91E26]/5" : ""}`}
          >
            <div className="col-span-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-gray-100 text-sm font-bold text-gray-500">{index + 1}</span>
                <span className="text-gray-300 cursor-grab" title="Sürükle-bırak">≡</span>
              </div>
            </div>
            <div className="col-span-3">
              <span className="text-sm font-medium text-gray-900 bg-[#D91E26]/10 text-[#D91E26] px-3 py-1 rounded-lg">{section.component}</span>
            </div>
            <div className="col-span-3">
              <span className="text-sm text-gray-700">{section.title}</span>
            </div>
            <div className="col-span-2">
              <button
                onClick={() => toggleActive(section.id, section.isActive)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${section.isActive ? "bg-[#D91E26]" : "bg-gray-300"
                  }`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${section.isActive ? "translate-x-6" : "translate-x-1"}`} />
              </button>
            </div>
            <div className="col-span-3 flex items-center justify-end gap-1">
              <button onClick={() => moveSection(index, "up")} disabled={index === 0} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed" title="Yukari">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>
              </button>
              <button onClick={() => moveSection(index, "down")} disabled={index === sections.length - 1} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed" title="Asagi">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </button>
            </div>
          </div>
        ))}

        {sections.length === 0 && (
          <div className="px-6 py-12 text-center text-gray-400">
            Henuz bolum eklenmemis. Yukaridaki butona tiklayarak toplu ekleyebilirsiniz.
          </div>
        )}
      </div>
    </div>
  );
}
