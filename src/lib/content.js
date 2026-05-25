import 'server-only';
import { unstable_noStore as noStore } from 'next/cache';
import { getDb } from '@/lib/db';

function parseSection(db, key) {
  const row = db.prepare('SELECT value FROM site_sections WHERE key = ?').get(key);
  return row ? JSON.parse(row.value) : null;
}

function mapBranch(row) {
  return {
    slug: row.slug,
    title: row.title,
    label: row.label,
    image: row.image,
    address: row.address,
    hours: row.hours,
    phone: row.phone,
    email: row.email,
    mapQuery: row.map_query,
    blurb: row.blurb
  };
}

function mapNewsPost(row) {
  return {
    slug: row.slug,
    title: row.title,
    dateLabel: row.date_label,
    author: row.author,
    category: row.category,
    views: row.views,
    likes: row.likes,
    listImage: row.list_image,
    heroImage: row.hero_image,
    contentImage: row.content_image,
    excerpt: row.excerpt,
    intro: row.intro,
    paragraphs: JSON.parse(row.paragraphs_json)
  };
}

function mapServiceItem(row) {
  return {
    slug: row.slug,
    title: row.title,
    icon: row.icon || '',
    summary: row.summary || '',
    details: row.details || ''
  };
}

export async function getSiteContent() {
  noStore();
  const db = getDb();
  return {
    header: parseSection(db, 'header'),
    footer: parseSection(db, 'footer'),
    homePage: parseSection(db, 'homePage'),
    contactPage: parseSection(db, 'contactPage'),
    branches: db.prepare('SELECT * FROM branches ORDER BY sort_order, title').all().map(mapBranch),
    quickContacts: db.prepare('SELECT * FROM quick_contacts ORDER BY sort_order, id').all().map((row) => ({
      id: row.id,
      title: row.title,
      icon: row.icon,
      lines: JSON.parse(row.lines_json)
    })),
    services: db.prepare('SELECT slug, title, icon, summary, details FROM services ORDER BY sort_order, title').all().map(mapServiceItem)
  };
}

export async function getNewsPosts() {
  noStore();
  const db = getDb();
  return db.prepare('SELECT * FROM news_posts ORDER BY sort_order, title').all().map(mapNewsPost);
}

export async function getNewsPost(slug) {
  noStore();
  const db = getDb();
  const row = db.prepare('SELECT * FROM news_posts WHERE slug = ?').get(slug);
  return row ? mapNewsPost(row) : null;
}

export async function getRecentPosts(currentSlug, limit = 4) {
  const posts = await getNewsPosts();
  return posts.filter((post) => post.slug !== currentSlug).slice(0, limit);
}

export async function getCategoryCounts() {
  const posts = await getNewsPosts();
  return posts.reduce((acc, post) => {
    acc[post.category] = (acc[post.category] || 0) + 1;
    return acc;
  }, {});
}

export async function getServiceItems() {
  const site = await getSiteContent();
  return site.services;
}

export async function getServiceItem(slug) {
  const services = await getServiceItems();
  return services.find((item) => item.slug === slug) || null;
}

export async function getServiceSlugs() {
  const services = await getServiceItems();
  return services.map((item) => item.slug);
}

export async function getServiceTitleMap() {
  const services = await getServiceItems();
  return Object.fromEntries(services.map((item) => [item.slug, item.title]));
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function getManagedRouteContent(key) {
  noStore();
  const db = getDb();
  const row = db.prepare('SELECT html FROM legacy_pages WHERE key = ?').get(key);
  return row?.html ?? '';
}

export async function getManagedRouteContents() {
  noStore();
  const db = getDb();
  return db.prepare('SELECT key, html FROM legacy_pages ORDER BY key').all().map((row) => ({
    key: row.key,
    html: row.html
  }));
}

export async function updateSiteSection(key, value) {
  const db = getDb();
  db.prepare('UPDATE site_sections SET value = ? WHERE key = ?').run(JSON.stringify(value), key);
}

export async function updateBranch(branch) {
  const db = getDb();
  db.prepare(`
    UPDATE branches
    SET title = ?, label = ?, image = ?, address = ?, hours = ?, phone = ?, email = ?, map_query = ?, blurb = ?
    WHERE slug = ?
  `).run(branch.title, branch.label, branch.image, branch.address, branch.hours, branch.phone, branch.email, branch.mapQuery, branch.blurb, branch.slug);
}

export async function updateQuickContact(contact) {
  const db = getDb();
  db.prepare('UPDATE quick_contacts SET title = ?, icon = ?, lines_json = ? WHERE id = ?').run(contact.title, contact.icon, JSON.stringify(contact.lines), contact.id);
}

export async function updateNewsPost(post) {
  const db = getDb();
  db.prepare(`
    UPDATE news_posts
    SET title = ?, date_label = ?, author = ?, category = ?, views = ?, likes = ?, list_image = ?, hero_image = ?, content_image = ?, excerpt = ?, intro = ?, paragraphs_json = ?
    WHERE slug = ?
  `).run(post.title, post.dateLabel, post.author, post.category, post.views, post.likes, post.listImage, post.heroImage, post.contentImage, post.excerpt, post.intro, JSON.stringify(post.paragraphs), post.slug);
}

export async function replaceNewsPosts(items) {
  const db = getDb();
  const removePost = db.prepare('DELETE FROM news_posts WHERE slug = ?');
  const upsertPost = db.prepare(`
    INSERT INTO news_posts (
      slug, title, date_label, author, category, views, likes, list_image, hero_image, content_image,
      excerpt, intro, paragraphs_json, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      title = excluded.title,
      date_label = excluded.date_label,
      author = excluded.author,
      category = excluded.category,
      views = excluded.views,
      likes = excluded.likes,
      list_image = excluded.list_image,
      hero_image = excluded.hero_image,
      content_image = excluded.content_image,
      excerpt = excluded.excerpt,
      intro = excluded.intro,
      paragraphs_json = excluded.paragraphs_json,
      sort_order = excluded.sort_order
  `);

  const transaction = db.transaction((rawItems) => {
    const normalizedItems = rawItems
      .map((item, index) => {
        const title = String(item?.title || '').trim();
        const slug = slugify(item?.slug || title || `news-${index + 1}`);
        return {
          slug,
          title: title || `Мэдээ ${index + 1}`,
          dateLabel: String(item?.dateLabel || '').trim(),
          author: String(item?.author || '').trim(),
          category: String(item?.category || '').trim(),
          views: Number(item?.views || 0),
          likes: Number(item?.likes || 0),
          listImage: String(item?.listImage || '').trim(),
          heroImage: String(item?.heroImage || '').trim(),
          contentImage: String(item?.contentImage || '').trim(),
          excerpt: String(item?.excerpt || '').trim(),
          intro: String(item?.intro || '').trim(),
          paragraphs: Array.isArray(item?.paragraphs)
            ? item.paragraphs.map((paragraph) => String(paragraph || '').trim()).filter(Boolean)
            : []
        };
      })
      .filter((item, index, array) => item.slug && array.findIndex((entry) => entry.slug === item.slug) === index);

    const nextSlugs = new Set(normalizedItems.map((item) => item.slug));
    const currentSlugs = db.prepare('SELECT slug FROM news_posts').all().map((row) => row.slug);

    currentSlugs
      .filter((slug) => !nextSlugs.has(slug))
      .forEach((slug) => removePost.run(slug));

    normalizedItems.forEach((item, index) => {
      upsertPost.run(
        item.slug,
        item.title,
        item.dateLabel,
        item.author,
        item.category,
        item.views,
        item.likes,
        item.listImage,
        item.heroImage,
        item.contentImage,
        item.excerpt,
        item.intro,
        JSON.stringify(item.paragraphs),
        index
      );
    });
  });

  transaction(items);
}

export async function updateManagedRouteContent(key, html) {
  const db = getDb();
  db.prepare('UPDATE legacy_pages SET html = ? WHERE key = ?').run(html, key);
}

export async function replaceServiceItems(items) {
  const db = getDb();
  const removeService = db.prepare('DELETE FROM services WHERE slug = ?');
  const upsertService = db.prepare(`
    INSERT INTO services (slug, title, icon, summary, details, sort_order)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      title = excluded.title,
      icon = excluded.icon,
      summary = excluded.summary,
      details = excluded.details,
      sort_order = excluded.sort_order
  `);

  const transaction = db.transaction((rawItems) => {
    const normalizedItems = rawItems
      .map((item, index) => {
        const title = String(item?.title || '').trim();
        const slug = slugify(item?.slug || title || `service-${index + 1}`);
        return {
          slug,
          title: title || `Үйлчилгээ ${index + 1}`,
          icon: String(item?.icon || '').trim(),
          summary: String(item?.summary || '').trim(),
          details: String(item?.details || '').trim()
        };
      })
      .filter((item, index, array) => item.slug && array.findIndex((entry) => entry.slug === item.slug) === index);

    const nextSlugs = new Set(normalizedItems.map((item) => item.slug));
    const currentSlugs = db.prepare('SELECT slug FROM services').all().map((row) => row.slug);

    currentSlugs
      .filter((slug) => !nextSlugs.has(slug))
      .forEach((slug) => removeService.run(slug));

    normalizedItems.forEach((item, index) => {
      upsertService.run(item.slug, item.title, item.icon, item.summary, item.details, index);
    });
  });

  transaction(items);
}
