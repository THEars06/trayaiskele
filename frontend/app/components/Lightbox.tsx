'use client';

import { useEffect } from 'react';
import Image from 'next/image';

export interface LightboxItem {
  src: string;
  caption?: string;
}

export default function Lightbox({
  items,
  index,
  onClose,
  onIndex,
}: {
  items: LightboxItem[];
  index: number | null;
  onClose: () => void;
  onIndex: (i: number) => void;
}) {
  const open = index !== null;

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onIndex(((index as number) + 1) % items.length);
      if (e.key === 'ArrowLeft') onIndex(((index as number) - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, index, items.length, onClose, onIndex]);

  if (!open || !items[index as number]) return null;
  const item = items[index as number];
  const many = items.length > 1;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/90 flex flex-col"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        aria-label="Kapat"
        className="absolute top-4 right-4 z-10 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>

      <div className="relative flex-1 m-4 sm:m-8 mb-2" onClick={(e) => e.stopPropagation()}>
        <Image src={item.src} alt={item.caption || 'Görsel'} fill sizes="100vw" className="object-contain" priority />
      </div>

      {(item.caption || many) && (
        <div className="px-6 pb-6 text-center text-white" onClick={(e) => e.stopPropagation()}>
          {item.caption && <p className="max-w-3xl mx-auto text-sm sm:text-base">{item.caption}</p>}
          {many && (
            <p className="text-xs text-gray-400 mt-1">
              {(index as number) + 1} / {items.length}
            </p>
          )}
        </div>
      )}

      {many && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onIndex(((index as number) - 1 + items.length) % items.length);
            }}
            aria-label="Önceki"
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onIndex(((index as number) + 1) % items.length);
            }}
            aria-label="Sonraki"
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      )}
    </div>
  );
}
