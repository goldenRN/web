'use client';

import { useMemo, useState } from 'react';
import CopyButton from '@/components/admin/CopyButton';

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function createEmptyPost() {
  const stamp = Date.now().toString(36);
  return {
    id: `post-${stamp}-${Math.random().toString(36).slice(2, 7)}`,
    slug: `news-${stamp}`,
    title: '',
    dateLabel: '',
    author: 'SOS Medica Mongolia',
    category: 'News',
    views: 0,
    likes: 0,
    listImage: '',
    heroImage: '',
    contentImage: '',
    excerpt: '',
    intro: '',
    paragraphsText: ''
  };
}

function normalizePosts(items = []) {
  return items.map((item, index) => ({
    id: item.id || `seed-post-${index}`,
    slug: item.slug || `news-${index + 1}`,
    title: item.title || '',
    dateLabel: item.dateLabel || '',
    author: item.author || '',
    category: item.category || '',
    views: Number(item.views || 0),
    likes: Number(item.likes || 0),
    listImage: item.listImage || '',
    heroImage: item.heroImage || '',
    contentImage: item.contentImage || '',
    excerpt: item.excerpt || '',
    intro: item.intro || '',
    paragraphsText: Array.isArray(item.paragraphs) ? item.paragraphs.join('\n\n') : ''
  }));
}

function truncate(value, max = 72) {
  if (!value) return '-';
  return value.length > max ? `${value.slice(0, max)}...` : value;
}

export default function NewsPostsTableEditor({ posts = [] }) {
  const initialPosts = useMemo(() => normalizePosts(posts), [posts]);
  const [items, setItems] = useState(initialPosts);
  const [selectedId, setSelectedId] = useState(initialPosts[0]?.id ?? null);

  const selectedPost = items.find((item) => item.id === selectedId) || null;

  function updateItem(id, field, value) {
    setItems((current) =>
      current.map((item) => {
        if (item.id !== id) return item;
        if (field === 'title') {
          const next = { ...item, title: value };
          if (!item.slug || item.slug.startsWith('news-') || item.slug === slugify(item.title)) {
            next.slug = slugify(value) || item.slug;
          }
          return next;
        }
        return { ...item, [field]: value };
      })
    );
  }

  function addItem() {
    const next = createEmptyPost();
    setItems((current) => [...current, next]);
    setSelectedId(next.id);
  }

  function deleteItem(id) {
    setItems((current) => {
      const next = current.filter((item) => item.id !== id);
      if (selectedId === id) {
        setSelectedId(next[0]?.id ?? null);
      }
      return next;
    });
  }

  function moveItem(id, direction) {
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

  const serializedPosts = JSON.stringify(
    items.map((item) => ({
      slug: item.slug,
      title: item.title,
      dateLabel: item.dateLabel,
      author: item.author,
      category: item.category,
      views: Number(item.views || 0),
      likes: Number(item.likes || 0),
      listImage: item.listImage,
      heroImage: item.heroImage,
      contentImage: item.contentImage,
      excerpt: item.excerpt,
      intro: item.intro,
      paragraphs: item.paragraphsText
        .split(/\n{2,}/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean)
    }))
  );

  return (
    <div className="space-y-5">
      <input type="hidden" name="newsPostsJson" value={serializedPosts} />

      <div className="overflow-hidden rounded-[1.25rem] border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-4 py-3.5">
          <div>
            <h3 className="font-display text-[1.5rem] font-bold text-[#273476]">Мэдээний хүснэгт</h3>
            <p className="text-[13px] text-slate-500">Мэдээний жагсаалт болон detail дээр харагдах агуулгыг хүснэгтээр удирдана.</p>
          </div>
          <button
            type="button"
            onClick={addItem}
            className="rounded-full bg-[#273476] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1d285f]"
          >
            + Мэдээ нэмэх
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left">
            <thead className="bg-slate-50/80">
              <tr>
                <th className="sticky top-0 z-10 bg-slate-50/95 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 backdrop-blur-sm">#</th>
                <th className="sticky top-0 z-10 bg-slate-50/95 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 backdrop-blur-sm">Гарчиг</th>
                <th className="sticky top-0 z-10 bg-slate-50/95 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 backdrop-blur-sm">Огноо</th>
                <th className="sticky top-0 z-10 bg-slate-50/95 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 backdrop-blur-sm">Ангилал</th>
                <th className="sticky top-0 z-10 bg-slate-50/95 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500 backdrop-blur-sm">Товч тайлбар</th>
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
                      <div className="text-sm font-semibold text-[#273476]">{item.title || 'Гарчиггүй мэдээ'}</div>
                      <div className="mt-1 text-xs text-slate-500">/{item.slug || 'slug-empty'}</div>
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{item.dateLabel || '-'}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{item.category || '-'}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">{truncate(item.excerpt || item.intro)}</td>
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
                          disabled={index === items.length - 1}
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

      {selectedPost ? (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1.12fr)_minmax(320px,0.88fr)]">
          <div className="rounded-[1.25rem] border border-slate-200 bg-slate-50/70 p-4 sm:p-5">
            <div className="mb-4">
              <h3 className="font-display text-[1.5rem] font-bold text-[#273476]">Мэдээ засварлах</h3>
              <p className="text-[13px] text-slate-500">Сонгосон мэдээний бүх дэлгэрэнгүй мэдээллийг эндээс шинэчилнэ.</p>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <label className="block">
                <span className="text-sm font-semibold text-slate-600">Slug</span>
                <input
                  value={selectedPost.slug}
                  onChange={(event) => updateItem(selectedPost.id, 'slug', slugify(event.target.value))}
                  className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-3 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-slate-600">Огноо</span>
                <input
                  value={selectedPost.dateLabel}
                  onChange={(event) => updateItem(selectedPost.id, 'dateLabel', event.target.value)}
                  className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-3 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block lg:col-span-2">
                <span className="text-sm font-semibold text-slate-600">Гарчиг</span>
                <input
                  value={selectedPost.title}
                  onChange={(event) => updateItem(selectedPost.id, 'title', event.target.value)}
                  className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-3 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-slate-600">Author</span>
                <input
                  value={selectedPost.author}
                  onChange={(event) => updateItem(selectedPost.id, 'author', event.target.value)}
                  className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-3 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-slate-600">Category</span>
                <input
                  value={selectedPost.category}
                  onChange={(event) => updateItem(selectedPost.id, 'category', event.target.value)}
                  className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-3 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-slate-600">Views</span>
                <input
                  type="number"
                  value={selectedPost.views}
                  onChange={(event) => updateItem(selectedPost.id, 'views', event.target.value)}
                  className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-3 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block">
                <span className="text-sm font-semibold text-slate-600">Likes</span>
                <input
                  type="number"
                  value={selectedPost.likes}
                  onChange={(event) => updateItem(selectedPost.id, 'likes', event.target.value)}
                  className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-3 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block lg:col-span-2">
                <span className="text-sm font-semibold text-slate-600">List image path</span>
                <input
                  value={selectedPost.listImage}
                  onChange={(event) => updateItem(selectedPost.id, 'listImage', event.target.value)}
                  className="mt-2 w-full rounded-[1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-3 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block lg:col-span-2">
                <span className="text-sm font-semibold text-slate-600">Hero image path</span>
                <input
                  value={selectedPost.heroImage}
                  onChange={(event) => updateItem(selectedPost.id, 'heroImage', event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-[15px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-4 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block lg:col-span-2">
                <span className="text-sm font-semibold text-slate-600">Content image path</span>
                <input
                  value={selectedPost.contentImage}
                  onChange={(event) => updateItem(selectedPost.id, 'contentImage', event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-[15px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-4 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block lg:col-span-2">
                <span className="text-sm font-semibold text-slate-600">Excerpt</span>
                <textarea
                  rows={4}
                  value={selectedPost.excerpt}
                  onChange={(event) => updateItem(selectedPost.id, 'excerpt', event.target.value)}
                  className="mt-2 min-h-[110px] w-full resize-y rounded-[1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-3 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block lg:col-span-2">
                <span className="text-sm font-semibold text-slate-600">Intro</span>
                <textarea
                  rows={4}
                  value={selectedPost.intro}
                  onChange={(event) => updateItem(selectedPost.id, 'intro', event.target.value)}
                  className="mt-2 min-h-[110px] w-full resize-y rounded-[1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-3 focus:ring-[#dbe4ff]"
                />
              </label>

              <label className="block lg:col-span-2">
                <span className="text-sm font-semibold text-slate-600">Paragraphs (хооронд нь хоосон мөрөөр тусгаарла)</span>
                <textarea
                  rows={12}
                  value={selectedPost.paragraphsText}
                  onChange={(event) => updateItem(selectedPost.id, 'paragraphsText', event.target.value)}
                  className="mt-2 min-h-[220px] w-full resize-y rounded-[1rem] border border-slate-200 bg-white px-3.5 py-2.5 text-[14px] text-slate-800 shadow-sm outline-none transition focus:border-[#3d4faa] focus:ring-3 focus:ring-[#dbe4ff]"
                />
              </label>
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-[1.25rem] border border-[#dbe4ff] bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#7a8fdc]">List image</div>
                  <div className="mt-1 text-sm font-semibold text-[#273476]">News card preview</div>
                </div>
                {selectedPost.listImage ? <CopyButton value={selectedPost.listImage} label="Copy path" /> : null}
              </div>
              {selectedPost.listImage ? (
                <img src={selectedPost.listImage} alt={selectedPost.title || 'List preview'} className="mt-3 h-40 w-full rounded-[1rem] object-cover" />
              ) : (
                <div className="mt-3 flex h-40 items-center justify-center rounded-[1rem] border border-dashed border-slate-200 bg-slate-50 text-sm text-slate-400">
                  Preview зураг алга
                </div>
              )}
            </div>

            <div className="rounded-[1.25rem] border border-[#dbe4ff] bg-white p-4 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7a8fdc]">Card preview</div>
              <div className="mt-2.5 text-[13px] font-medium leading-6 text-[#67a8ff]">
                {selectedPost.dateLabel || 'Огноо'} | By {selectedPost.author || 'Author'}
              </div>
              <h4 className="mt-3 text-[1.7rem] font-bold leading-[1.2] text-[#273476]">{selectedPost.title || 'Мэдээний гарчиг'}</h4>
              <p className="mt-3 text-sm leading-6 text-slate-600">{selectedPost.excerpt || selectedPost.intro || 'Товч танилцуулга энд харагдана.'}</p>
              <div className="mt-4 flex items-center gap-4 text-sm font-medium text-[#6e7de2]">
                <span className="inline-flex items-center gap-2">
                  <i className="bi bi-eye text-[18px]"></i>
                  {selectedPost.views || 0}
                </span>
                <span className="inline-flex items-center gap-2 text-[#ef6f8f]">
                  <i className="bi bi-heart text-[18px]"></i>
                  {selectedPost.likes || 0}
                </span>
              </div>
            </div>

            <div className="rounded-[1.25rem] border border-[#dbe4ff] bg-white p-4 shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7a8fdc]">Detail preview</div>
              <p className="mt-2.5 text-sm leading-6 text-slate-600">{selectedPost.intro || 'Detail intro энд харагдана.'}</p>
              <p className="mt-3 text-sm leading-6 text-slate-500">{truncate(selectedPost.paragraphsText, 260)}</p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
