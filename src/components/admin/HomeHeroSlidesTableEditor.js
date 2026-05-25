'use client';

import { useMemo, useState } from 'react';
import CopyButton from '@/components/admin/CopyButton';

function createEmptySlide() {
  return {
    id: `slide-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    kicker: '',
    title: '',
    lead: '',
    support: '',
    image: ''
  };
}

function normalizeSlides(slides = []) {
  return slides.map((slide, index) => ({
    id: slide.id || `seed-slide-${index}`,
    kicker: slide.kicker || '',
    title: slide.title || '',
    lead: slide.lead || '',
    support: slide.support || '',
    image: slide.image || ''
  }));
}

function truncate(value, max = 46) {
  if (!value) return '-';
  return value.length > max ? `${value.slice(0, max)}...` : value;
}

export default function HomeHeroSlidesTableEditor({ slides = [] }) {
  const initialSlides = useMemo(() => normalizeSlides(slides), [slides]);
  const [items, setItems] = useState(initialSlides);
  const [selectedId, setSelectedId] = useState(initialSlides[0]?.id ?? null);

  const selectedSlide = items.find((item) => item.id === selectedId) || null;

  function updateSlide(id, field, value) {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  }

  function addSlide() {
    const next = createEmptySlide();
    setItems((current) => [...current, next]);
    setSelectedId(next.id);
  }

  function deleteSlide(id) {
    setItems((current) => {
      const next = current.filter((item) => item.id !== id);
      if (selectedId === id) {
        setSelectedId(next[0]?.id ?? null);
      }
      return next;
    });
  }

  function moveSlide(id, direction) {
    setItems((current) => {
      const index = current.findIndex((item) => item.id === id);
      if (index === -1) return current;
      const targetIndex = direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= current.length) return current;
      const next = [...current];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
  }

  const serializedSlides = JSON.stringify(
    items.map(({ kicker, title, lead, support, image }) => ({
      kicker,
      title,
      lead,
      support,
      image
    }))
  );

  return (
    <div className="space-y-5">
      <input type="hidden" name="slidesJson" value={serializedSlides} />

      <div className="overflow-hidden rounded-[1.25rem] border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-4 py-3.5">
          <div>
            <h3 className="font-display text-[1.5rem] font-bold text-[#273476]">Banner Slides</h3>
            <p className="text-[13px] text-slate-500">Нүүрний banner мэдээллийг хүснэгтээр удирдана.</p>
          </div>
          <button
            type="button"
            onClick={addSlide}
            className="rounded-full bg-[#273476] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1d285f]"
          >
            + Banner нэмэх
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left">
            <thead className="bg-slate-50/80">
              <tr>
                <th className="sticky top-0 z-10 bg-slate-50/95 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 backdrop-blur-sm">#</th>
                <th className="sticky top-0 z-10 bg-slate-50/95 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 backdrop-blur-sm">Title</th>
                <th className="sticky top-0 z-10 bg-slate-50/95 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 backdrop-blur-sm">Lead</th>
                <th className="sticky top-0 z-10 bg-slate-50/95 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 backdrop-blur-sm">Image</th>
                <th className="sticky top-0 z-10 bg-slate-50/95 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 backdrop-blur-sm">Үйлдэл</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((item, index) => {
                const isActive = item.id === selectedId;
                return (
                  <tr key={item.id} className={isActive ? 'bg-[#f8fbff]' : 'bg-white'}>
                    <td className="px-4 py-3.5 text-sm font-semibold text-slate-500">{index + 1}</td>
                    <td className="px-4 py-3.5">
                      <div className="text-sm font-semibold text-[#273476]">{item.title || 'Гарчиггүй banner'}</div>
                      <div className="mt-1 text-xs text-slate-500">{item.kicker || 'Kicker хоосон'}</div>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{truncate(item.lead)}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-500">{truncate(item.image)}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-nowrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedId(item.id)}
                          title="Edit"
                          aria-label="Edit"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#d9e3ff] bg-white text-[#3346a0] transition hover:bg-[#edf2ff]"
                        >
                          <i className="bi bi-pencil-square text-base"></i>
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSlide(item.id, 'up')}
                          disabled={index === 0}
                          title="Up"
                          aria-label="Up"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <i className="bi bi-arrow-up text-base"></i>
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSlide(item.id, 'down')}
                          disabled={index === items.length - 1}
                          title="Down"
                          aria-label="Down"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <i className="bi bi-arrow-down text-base"></i>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteSlide(item.id)}
                          title="Delete"
                          aria-label="Delete"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-100"
                        >
                          <i className="bi bi-trash text-base"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedSlide ? (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,0.85fr)]">
          <div className="rounded-[1.25rem] border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-[1.5rem] font-bold text-[#273476]">Banner засварлах</h3>
                <p className="text-[13px] text-slate-500">Сонгосон slide-ийн агуулгыг эндээс шинэчилнэ.</p>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <label className="block">
                <span className="text-sm font-semibold text-slate-600">Kicker</span>
                <input
                  value={selectedSlide.kicker}
                  onChange={(event) => updateSlide(selectedSlide.id, 'kicker', event.target.value)}
                  className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-3 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-slate-600">Title</span>
                <input
                  value={selectedSlide.title}
                  onChange={(event) => updateSlide(selectedSlide.id, 'title', event.target.value)}
                  className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-3 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block lg:col-span-2">
                <span className="text-sm font-semibold text-slate-600">Lead</span>
                <input
                  value={selectedSlide.lead}
                  onChange={(event) => updateSlide(selectedSlide.id, 'lead', event.target.value)}
                  className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-3 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block lg:col-span-2">
                <span className="text-sm font-semibold text-slate-600">Support</span>
                <textarea
                  rows={5}
                  value={selectedSlide.support}
                  onChange={(event) => updateSlide(selectedSlide.id, 'support', event.target.value)}
                  className="mt-2 min-h-[120px] w-full resize-y rounded-[1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-3 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block lg:col-span-2">
                <span className="text-sm font-semibold text-slate-600">Image path</span>
                <input
                  value={selectedSlide.image}
                  onChange={(event) => updateSlide(selectedSlide.id, 'image', event.target.value)}
                  className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-3 focus:ring-[#dbe4ff]"
                />
                <p className="mt-2 text-xs leading-6 text-slate-500">
                  Зураг upload хийх бол дээрх Media Upload хэсгээс замаа авч энд paste хийнэ.
                </p>
              </label>
            </div>
          </div>

          <div className="rounded-[1.25rem] border border-[#dbe4ff] bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7a8fdc]">Banner preview</div>
                <div className="mt-1 text-sm font-semibold text-[#273476]">{selectedSlide.title || 'Гарчиггүй banner'}</div>
              </div>
              {selectedSlide.image ? <CopyButton value={selectedSlide.image} label="Copy path" /> : null}
            </div>

            {selectedSlide.image ? (
                <img src={selectedSlide.image} alt={selectedSlide.title || 'Banner preview'} className="mt-3 h-40 w-full rounded-[1rem] object-cover" />
            ) : (
                <div className="mt-3 flex h-40 items-center justify-center rounded-[1rem] border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-400">
                Preview зураг алга
              </div>
            )}

            <div className="mt-4 rounded-[1rem] bg-[#f8fbff] p-3.5">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7a8fdc]">
                {selectedSlide.kicker || 'Kicker хоосон'}
              </div>
              <h4 className="mt-3 text-xl font-bold text-[#273476]">{selectedSlide.title || 'Banner title'}</h4>
              <p className="mt-2 text-sm leading-7 text-slate-600">{selectedSlide.lead || 'Lead хоосон байна.'}</p>
              <p className="mt-3 text-sm leading-7 text-slate-500">{selectedSlide.support || 'Support текст хоосон байна.'}</p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
