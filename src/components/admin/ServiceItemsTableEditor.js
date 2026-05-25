'use client';

import { useMemo, useState } from 'react';

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function createEmptyService() {
  const stamp = Date.now().toString(36);
  return {
    id: `service-${stamp}-${Math.random().toString(36).slice(2, 7)}`,
    slug: `new-service-${stamp}`,
    title: '',
    icon: 'fas fa-stethoscope',
    summary: '',
    details: ''
  };
}

function normalizeServices(items = []) {
  return items.map((item, index) => ({
    id: item.id || `seed-service-${index}`,
    slug: item.slug || `service-${index + 1}`,
    title: item.title || '',
    icon: item.icon || '',
    summary: item.summary || '',
    details: item.details || ''
  }));
}

function truncate(value, max = 64) {
  if (!value) return '-';
  return value.length > max ? `${value.slice(0, max)}...` : value;
}

export default function ServiceItemsTableEditor({ items = [] }) {
  const initialItems = useMemo(() => normalizeServices(items), [items]);
  const [services, setServices] = useState(initialItems);
  const [selectedId, setSelectedId] = useState(initialItems[0]?.id ?? null);

  const selectedItem = services.find((item) => item.id === selectedId) || null;

  function updateItem(id, field, value) {
    setServices((current) =>
      current.map((item) => {
        if (item.id !== id) return item;
        if (field === 'title') {
          const next = { ...item, title: value };
          if (!item.slug || item.slug.startsWith('new-service-') || item.slug === slugify(item.title)) {
            next.slug = slugify(value) || item.slug;
          }
          return next;
        }
        return { ...item, [field]: value };
      })
    );
  }

  function addItem() {
    const next = createEmptyService();
    setServices((current) => [...current, next]);
    setSelectedId(next.id);
  }

  function deleteItem(id) {
    setServices((current) => {
      const next = current.filter((item) => item.id !== id);
      if (selectedId === id) {
        setSelectedId(next[0]?.id ?? null);
      }
      return next;
    });
  }

  function moveItem(id, direction) {
    setServices((current) => {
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

  const serializedItems = JSON.stringify(
    services.map(({ slug, title, icon, summary, details }) => ({
      slug,
      title,
      icon,
      summary,
      details
    }))
  );

  return (
    <div className="space-y-5">
      <input type="hidden" name="servicesJson" value={serializedItems} />

      <div className="overflow-hidden rounded-[1.25rem] border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-4 py-3.5">
          <div>
            <h3 className="font-display text-[1.5rem] font-bold text-[#273476]">Үйлчилгээний хүснэгт</h3>
            <p className="text-[13px] text-slate-500">Үйлчилгээний overview card-уудын гарчиг, тайлбар, icon, дэлгэрэнгүй мэдээллийг эндээс удирдана.</p>
          </div>
          <button
            type="button"
            onClick={addItem}
            className="rounded-full bg-[#273476] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1d285f]"
          >
            + Үйлчилгээ нэмэх
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left">
            <thead className="bg-slate-50/80">
              <tr>
                <th className="sticky top-0 z-10 bg-slate-50/95 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 backdrop-blur-sm">#</th>
                <th className="sticky top-0 z-10 bg-slate-50/95 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 backdrop-blur-sm">Үйлчилгээ</th>
                <th className="sticky top-0 z-10 bg-slate-50/95 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 backdrop-blur-sm">Icon</th>
                <th className="sticky top-0 z-10 bg-slate-50/95 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 backdrop-blur-sm">Товч тайлбар</th>
                <th className="sticky top-0 z-10 bg-slate-50/95 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 backdrop-blur-sm">Дэлгэрэнгүй</th>
                <th className="sticky top-0 z-10 bg-slate-50/95 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 backdrop-blur-sm">Үйлдэл</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {services.map((item, index) => {
                const isActive = item.id === selectedId;
                return (
                  <tr key={item.id} className={isActive ? 'bg-[#f8fbff]' : 'bg-white'}>
                    <td className="px-4 py-3.5 text-sm font-semibold text-slate-500">{index + 1}</td>
                    <td className="px-4 py-3.5">
                      <div className="text-sm font-semibold text-[#273476]">{item.title || 'Гарчиггүй үйлчилгээ'}</div>
                      <div className="mt-1 text-xs text-slate-500">/{item.slug || 'slug-empty'}</div>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{truncate(item.icon, 28)}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{truncate(item.summary)}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{truncate(item.details, 88)}</td>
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
                          onClick={() => moveItem(item.id, 'up')}
                          disabled={index === 0}
                          title="Up"
                          aria-label="Up"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <i className="bi bi-arrow-up text-base"></i>
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(item.id, 'down')}
                          disabled={index === services.length - 1}
                          title="Down"
                          aria-label="Down"
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <i className="bi bi-arrow-down text-base"></i>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteItem(item.id)}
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

      {selectedItem ? (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
          <div className="rounded-[1.25rem] border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
            <div className="mb-4">
              <h3 className="font-display text-[1.5rem] font-bold text-[#273476]">Үйлчилгээ засварлах</h3>
              <p className="text-[13px] text-slate-500">Сонгосон card-ийн агуулгыг эндээс шинэчилнэ.</p>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <label className="block">
                <span className="text-sm font-semibold text-slate-600">Slug</span>
                <input
                  value={selectedItem.slug}
                  onChange={(event) => updateItem(selectedItem.id, 'slug', slugify(event.target.value))}
                  className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-3 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-slate-600">Icon class</span>
                <input
                  value={selectedItem.icon}
                  onChange={(event) => updateItem(selectedItem.id, 'icon', event.target.value)}
                  className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-3 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block lg:col-span-2">
                <span className="text-sm font-semibold text-slate-600">Title</span>
                <input
                  value={selectedItem.title}
                  onChange={(event) => updateItem(selectedItem.id, 'title', event.target.value)}
                  className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-3 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block lg:col-span-2">
                <span className="text-sm font-semibold text-slate-600">Товч тайлбар</span>
                <textarea
                  rows={4}
                  value={selectedItem.summary}
                  onChange={(event) => updateItem(selectedItem.id, 'summary', event.target.value)}
                  className="mt-2 min-h-[110px] w-full resize-y rounded-[1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-3 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block lg:col-span-2">
                <span className="text-sm font-semibold text-slate-600">Дэлгэрэнгүй мэдээлэл</span>
                <textarea
                  rows={7}
                  value={selectedItem.details}
                  onChange={(event) => updateItem(selectedItem.id, 'details', event.target.value)}
                  className="mt-2 min-h-[150px] w-full resize-y rounded-[1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-3 focus:ring-[#dbe4ff]"
                />
              </label>
            </div>
          </div>

          <div className="rounded-[1.25rem] border border-[#dbe4ff] bg-white p-4 shadow-sm">
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7a8fdc]">Card preview</div>
            <div className="mt-3 rounded-[1.1rem] border border-[#dbe4ff] bg-white p-5 shadow-[0_14px_28px_rgba(32,48,108,0.08)]">
              <div className="mb-5 inline-flex h-16 w-16 items-center justify-center rounded-[1.2rem] bg-[#edf2ff] text-[#3346a0]">
                {selectedItem.icon ? <i className={`${selectedItem.icon} text-[1.55rem]`}></i> : <i className="bi bi-grid text-[1.55rem]"></i>}
              </div>
              <h4 className="text-[1.65rem] font-bold leading-tight text-[#273476]">{selectedItem.title || 'Үйлчилгээний нэр'}</h4>
              <p className="mt-3 text-[14px] leading-6 text-slate-600">{selectedItem.summary || 'Энд товч тайлбар харагдана.'}</p>
              <div className="mt-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">/{selectedItem.slug || 'service-slug'}</div>
            </div>

            <div className="mt-4 rounded-[1rem] bg-[#f8fbff] p-3.5">
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7a8fdc]">Detail preview</div>
              <p className="mt-2.5 text-sm leading-6 text-slate-600">
                {selectedItem.details || 'Дэлгэрэнгүй мэдээлэл энэ хэсэгт preview байдлаар харагдана.'}
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
