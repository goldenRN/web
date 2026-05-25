'use client';

import { useMemo, useState } from 'react';
import CopyButton from '@/components/admin/CopyButton';

function SlidePreview({ slide, index }) {
  const previewSrc = slide.previewUrl || slide.image;

  return (
    <div className="rounded-[1.3rem] border border-[#dbe4ff] bg-white p-3 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7a8fdc]">
            Slide {index + 1} preview
          </div>
          <div className="mt-1 text-sm font-semibold text-slate-700">{slide.title || 'Гарчиг хоосон байна'}</div>
          <div className="mt-1 break-all text-xs leading-6 text-slate-500">
            {slide.image || 'Зургийн зам оруулаагүй байна'}
          </div>
        </div>
        {slide.image ? <CopyButton value={slide.image} label="Copy path" /> : null}
      </div>
      {previewSrc ? (
        <img src={previewSrc} alt={slide.title || `Slide ${index + 1}`} className="mt-3 h-44 w-full rounded-2xl object-cover" />
      ) : (
        <div className="mt-3 flex h-44 items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-400">
          Preview зураг алга
        </div>
      )}
      <div className="mt-3 rounded-2xl bg-[#f8fbff] px-4 py-3 text-sm leading-7 text-slate-600">
        <div className="font-semibold text-[#273476]">{slide.kicker || 'Kicker хоосон байна'}</div>
        <div className="mt-2 text-[15px] font-medium text-slate-700">{slide.lead || 'Lead хоосон байна'}</div>
      </div>
    </div>
  );
}

function moveItem(items, fromIndex, toIndex) {
  const next = [...items];
  const [item] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, item);
  return next;
}

export default function HomeHeroSlidesEditor({ slides = [] }) {
  const [orderedSlides, setOrderedSlides] = useState(
    slides.map((slide, index) => ({
      id: `slide-${index}-${slide.title || 'item'}`,
      kicker: slide.kicker || '',
      title: slide.title || '',
      lead: slide.lead || '',
      support: slide.support || '',
      image: slide.image || '',
      previewUrl: ''
    }))
  );

  const canRender = useMemo(() => orderedSlides.length > 0, [orderedSlides.length]);

  const updateSlide = (index, field, value) => {
    setOrderedSlides((current) =>
      current.map((slide, slideIndex) => (slideIndex === index ? { ...slide, [field]: value } : slide))
    );
  };

  const updateFilePreview = (index, file) => {
    if (!file) return;
    const nextPreview = URL.createObjectURL(file);
    setOrderedSlides((current) =>
      current.map((slide, slideIndex) => (slideIndex === index ? { ...slide, previewUrl: nextPreview } : slide))
    );
  };

  const moveUp = (index) => {
    if (index === 0) return;
    setOrderedSlides((current) => moveItem(current, index, index - 1));
  };

  const moveDown = (index) => {
    if (index === orderedSlides.length - 1) return;
    setOrderedSlides((current) => moveItem(current, index, index + 1));
  };

  if (!canRender) return null;

  return (
    <div className="space-y-6">
      {orderedSlides.map((slide, index) => (
        <div key={slide.id} className="rounded-[1.6rem] border border-slate-200 bg-slate-50/70 p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-[1.7rem] font-bold text-[#273476]">Banner Slide {index + 1}</h3>
              <p className="text-sm text-slate-500">Нүүрний hero carousel дээрх slide</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => moveUp(index)}
                disabled={index === 0}
                className="rounded-full border border-[#d9e3ff] bg-white px-4 py-2 text-sm font-semibold text-[#3346a0] transition hover:bg-[#edf2ff] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Дээш
              </button>
              <button
                type="button"
                onClick={() => moveDown(index)}
                disabled={index === orderedSlides.length - 1}
                className="rounded-full border border-[#d9e3ff] bg-white px-4 py-2 text-sm font-semibold text-[#3346a0] transition hover:bg-[#edf2ff] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Доош
              </button>
            </div>
          </div>

          <div className="grid gap-5 xl:grid-cols-[minmax(0,1.2fr)_minmax(340px,0.8fr)]">
            <div className="grid gap-4 lg:grid-cols-2">
              <label className="block">
                <span className="text-sm font-semibold text-slate-600">Kicker</span>
                <input
                  name={`slide-${index}-kicker`}
                  value={slide.kicker}
                  onChange={(event) => updateSlide(index, 'kicker', event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-[15px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-4 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-slate-600">Title</span>
                <input
                  name={`slide-${index}-title`}
                  value={slide.title}
                  onChange={(event) => updateSlide(index, 'title', event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-[15px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-4 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block lg:col-span-2">
                <span className="text-sm font-semibold text-slate-600">Lead</span>
                <input
                  name={`slide-${index}-lead`}
                  value={slide.lead}
                  onChange={(event) => updateSlide(index, 'lead', event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-[15px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-4 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block lg:col-span-2">
                <span className="text-sm font-semibold text-slate-600">Support</span>
                <textarea
                  name={`slide-${index}-support`}
                  value={slide.support}
                  onChange={(event) => updateSlide(index, 'support', event.target.value)}
                  rows={5}
                  className="mt-2 min-h-[140px] w-full resize-y rounded-2xl border border-slate-200 bg-white px-4 py-3 text-[15px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-4 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-slate-600">Image path</span>
                <input
                  name={`slide-${index}-image`}
                  value={slide.image}
                  onChange={(event) => updateSlide(index, 'image', event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-[15px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-4 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-slate-600">Шинэ зураг upload</span>
                <input
                  type="file"
                  name={`slide-${index}-imageFile`}
                  accept="image/*"
                  onChange={(event) => updateFilePreview(index, event.target.files?.[0])}
                  className="mt-2 block w-full rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-3 text-sm text-slate-600 file:mr-4 file:rounded-full file:border-0 file:bg-[#edf2ff] file:px-4 file:py-2 file:font-semibold file:text-[#3346a0] hover:border-[#b9c9ff]"
                />
                <p className="mt-2 text-xs leading-6 text-slate-500">
                  Reorder хийж дуусаад зураг upload хийвэл илүү найдвартай.
                </p>
              </label>
            </div>

            <SlidePreview slide={slide} index={index} />
          </div>
        </div>
      ))}
    </div>
  );
}
