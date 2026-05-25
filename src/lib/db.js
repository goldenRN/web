import 'server-only';
import { createRequire } from 'module';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs';
import path from 'path';
import { routeContentMap } from '@/lib/generatedLegacyContent';

const dataDir = path.join(process.cwd(), 'data');
const dbPath = path.join(dataDir, 'cms.sqlite');
const jsonStorePath = path.join(dataDir, 'cms.json');
const siteSeedPath = path.join(process.cwd(), 'content', 'site.json');
const newsSeedPath = path.join(process.cwd(), 'content', 'news.json');
const PAGE_BANNER_PATTERN = /<div class=\"page-banner[\s\S]*?<\/div>\s*/;

const require = createRequire(import.meta.url);
let DatabaseSync = null;

try {
  ({ DatabaseSync } = require('node:sqlite'));
} catch {
  DatabaseSync = null;
}

function stripLegacyPageBanner(html) {
  return html.replace(PAGE_BANNER_PATTERN, '');
}

function readSeed(filePath) {
  return JSON.parse(readFileSync(filePath, 'utf8'));
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildSeedState() {
  const siteSeed = readSeed(siteSeedPath);
  const newsSeed = readSeed(newsSeedPath);

  return {
    sections: {
      header: siteSeed.header,
      footer: siteSeed.footer,
      contactPage: siteSeed.contactPage,
      homePage: siteSeed.homePage
    },
    branches: siteSeed.branches.map((branch, index) => ({
      slug: branch.slug,
      title: branch.title,
      label: branch.label,
      image: branch.image,
      address: branch.address,
      hours: branch.hours,
      phone: branch.phone,
      email: branch.email,
      mapQuery: branch.mapQuery,
      blurb: branch.blurb,
      sortOrder: index
    })),
    quickContacts: siteSeed.quickContacts.map((contact, index) => ({
      id: index + 1,
      title: contact.title,
      icon: contact.icon,
      lines: contact.lines,
      sortOrder: index
    })),
    services: siteSeed.services.map((service, index) => ({
      slug: service.slug,
      title: service.title,
      icon: service.icon || '',
      summary: service.summary || '',
      details: service.details || '',
      sortOrder: index
    })),
    legacyPages: ['about', 'services', 'membership', 'careers'].map((key) => ({
      key,
      html: stripLegacyPageBanner(routeContentMap[key])
    })),
    newsPosts: newsSeed.map((post, index) => ({
      slug: post.slug,
      title: post.title,
      dateLabel: post.dateLabel,
      author: post.author,
      category: post.category,
      views: post.views,
      likes: post.likes,
      listImage: post.listImage,
      heroImage: post.heroImage,
      contentImage: post.contentImage,
      excerpt: post.excerpt,
      intro: post.intro,
      paragraphs: post.paragraphs,
      sortOrder: index
    }))
  };
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function ensureJsonStoreFile() {
  mkdirSync(dataDir, { recursive: true });
  if (!existsSync(jsonStorePath)) {
    writeFileSync(jsonStorePath, JSON.stringify(buildSeedState(), null, 2), 'utf8');
  }
}

function createJsonBackend() {
  ensureJsonStoreFile();

  const readState = () => JSON.parse(readFileSync(jsonStorePath, 'utf8'));
  const writeState = (state) => {
    writeFileSync(jsonStorePath, JSON.stringify(state, null, 2), 'utf8');
  };

  return {
    kind: 'json',
    getSection(key) {
      const state = readState();
      return clone(state.sections[key] ?? null);
    },
    setSection(key, value) {
      const state = readState();
      state.sections[key] = clone(value);
      writeState(state);
    },
    getBranches() {
      const state = readState();
      return clone(state.branches).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.title.localeCompare(b.title));
    },
    updateBranch(branch) {
      const state = readState();
      state.branches = state.branches.map((item) => (item.slug === branch.slug ? { ...item, ...clone(branch) } : item));
      writeState(state);
    },
    getQuickContacts() {
      const state = readState();
      return clone(state.quickContacts).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.id - b.id);
    },
    updateQuickContact(contact) {
      const state = readState();
      state.quickContacts = state.quickContacts.map((item) => (item.id === contact.id ? { ...item, ...clone(contact) } : item));
      writeState(state);
    },
    getServices() {
      const state = readState();
      return clone(state.services).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.title.localeCompare(b.title));
    },
    replaceServices(items) {
      const normalizedItems = items
        .map((item, index) => {
          const title = String(item?.title || '').trim();
          const slug = slugify(item?.slug || title || `service-${index + 1}`);
          return {
            slug,
            title: title || `Үйлчилгээ ${index + 1}`,
            icon: String(item?.icon || '').trim(),
            summary: String(item?.summary || '').trim(),
            details: String(item?.details || '').trim(),
            sortOrder: index
          };
        })
        .filter((item, index, array) => item.slug && array.findIndex((entry) => entry.slug === item.slug) === index);

      const state = readState();
      state.services = normalizedItems;
      writeState(state);
    },
    getLegacyPage(key) {
      const state = readState();
      const row = state.legacyPages.find((item) => item.key === key);
      return row ? row.html : '';
    },
    getLegacyPages() {
      const state = readState();
      return clone(state.legacyPages).sort((a, b) => a.key.localeCompare(b.key));
    },
    updateLegacyPage(key, html) {
      const state = readState();
      const existing = state.legacyPages.find((item) => item.key === key);
      if (existing) {
        existing.html = html;
      } else {
        state.legacyPages.push({ key, html });
      }
      writeState(state);
    },
    getNewsPosts() {
      const state = readState();
      return clone(state.newsPosts).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.title.localeCompare(b.title));
    },
    getNewsPost(slug) {
      const state = readState();
      const row = state.newsPosts.find((item) => item.slug === slug);
      return row ? clone(row) : null;
    },
    updateNewsPost(post) {
      const state = readState();
      state.newsPosts = state.newsPosts.map((item) => (item.slug === post.slug ? { ...item, ...clone(post) } : item));
      writeState(state);
    },
    replaceNewsPosts(items) {
      const normalizedItems = items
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
              : [],
            sortOrder: index
          };
        })
        .filter((item, index, array) => item.slug && array.findIndex((entry) => entry.slug === item.slug) === index);

      const state = readState();
      state.newsPosts = normalizedItems;
      writeState(state);
    }
  };
}

function createSqliteDb() {
  mkdirSync(dataDir, { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec(`
    CREATE TABLE IF NOT EXISTS site_sections (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS branches (
      slug TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      label TEXT NOT NULL,
      image TEXT NOT NULL,
      address TEXT NOT NULL,
      hours TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      map_query TEXT NOT NULL,
      blurb TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS quick_contacts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      icon TEXT NOT NULL,
      lines_json TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS services (
      slug TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT '',
      summary TEXT NOT NULL DEFAULT '',
      details TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS legacy_pages (
      key TEXT PRIMARY KEY,
      html TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS news_posts (
      slug TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      date_label TEXT NOT NULL,
      author TEXT NOT NULL,
      category TEXT NOT NULL,
      views INTEGER NOT NULL DEFAULT 0,
      likes INTEGER NOT NULL DEFAULT 0,
      list_image TEXT NOT NULL,
      hero_image TEXT NOT NULL,
      content_image TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      intro TEXT NOT NULL,
      paragraphs_json TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );
  `);
  return db;
}

function ensureColumn(db, table, column, definition) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all();
  const exists = columns.some((item) => item.name === column);
  if (!exists) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

function runMigrations(db) {
  ensureColumn(db, 'services', 'icon', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'services', 'summary', "TEXT NOT NULL DEFAULT ''");
  ensureColumn(db, 'services', 'details', "TEXT NOT NULL DEFAULT ''");
}

function seedSqliteIfEmpty(db) {
  const siteSeed = readSeed(siteSeedPath);
  const newsSeed = readSeed(newsSeedPath);
  const insertSection = db.prepare('INSERT INTO site_sections (key, value) VALUES (?, ?)');
  const ensureSection = (key, value) => {
    const exists = db.prepare('SELECT 1 FROM site_sections WHERE key = ?').get(key);
    if (!exists) {
      insertSection.run(key, JSON.stringify(value));
    }
  };

  ensureSection('header', siteSeed.header);
  ensureSection('footer', siteSeed.footer);
  ensureSection('contactPage', siteSeed.contactPage);
  ensureSection('homePage', siteSeed.homePage);

  if (db.prepare('SELECT COUNT(*) AS count FROM branches').get().count === 0) {
    const insertBranch = db.prepare(`
      INSERT INTO branches (slug, title, label, image, address, hours, phone, email, map_query, blurb, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    siteSeed.branches.forEach((branch, index) => {
      insertBranch.run(
        branch.slug,
        branch.title,
        branch.label,
        branch.image,
        branch.address,
        branch.hours,
        branch.phone,
        branch.email,
        branch.mapQuery,
        branch.blurb,
        index
      );
    });
  }

  if (db.prepare('SELECT COUNT(*) AS count FROM quick_contacts').get().count === 0) {
    const insertQuickContact = db.prepare(`
      INSERT INTO quick_contacts (title, icon, lines_json, sort_order)
      VALUES (?, ?, ?, ?)
    `);
    siteSeed.quickContacts.forEach((contact, index) => {
      insertQuickContact.run(contact.title, contact.icon, JSON.stringify(contact.lines), index);
    });
  }

  if (db.prepare('SELECT COUNT(*) AS count FROM services').get().count === 0) {
    const insertService = db.prepare('INSERT INTO services (slug, title, icon, summary, details, sort_order) VALUES (?, ?, ?, ?, ?, ?)');
    siteSeed.services.forEach((service, index) => {
      insertService.run(service.slug, service.title, service.icon || '', service.summary || '', service.details || '', index);
    });
  }

  if (db.prepare('SELECT COUNT(*) AS count FROM legacy_pages').get().count === 0) {
    const insertLegacyPage = db.prepare('INSERT INTO legacy_pages (key, html) VALUES (?, ?)');
    ['about', 'services', 'membership', 'careers'].forEach((key) => {
      insertLegacyPage.run(key, stripLegacyPageBanner(routeContentMap[key]));
    });
  }

  if (db.prepare('SELECT COUNT(*) AS count FROM news_posts').get().count === 0) {
    const insertNews = db.prepare(`
      INSERT INTO news_posts (
        slug, title, date_label, author, category, views, likes, list_image, hero_image, content_image,
        excerpt, intro, paragraphs_json, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    newsSeed.forEach((post, index) => {
      insertNews.run(
        post.slug,
        post.title,
        post.dateLabel,
        post.author,
        post.category,
        post.views,
        post.likes,
        post.listImage,
        post.heroImage,
        post.contentImage,
        post.excerpt,
        post.intro,
        JSON.stringify(post.paragraphs),
        index
      );
    });
  }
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
    blurb: row.blurb,
    sortOrder: row.sort_order ?? 0
  };
}

function mapQuickContact(row) {
  return {
    id: row.id,
    title: row.title,
    icon: row.icon,
    lines: JSON.parse(row.lines_json),
    sortOrder: row.sort_order ?? 0
  };
}

function mapService(row) {
  return {
    slug: row.slug,
    title: row.title,
    icon: row.icon || '',
    summary: row.summary || '',
    details: row.details || '',
    sortOrder: row.sort_order ?? 0
  };
}

function mapNews(row) {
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
    paragraphs: JSON.parse(row.paragraphs_json),
    sortOrder: row.sort_order ?? 0
  };
}

function createSqliteBackend() {
  const db = createSqliteDb();
  runMigrations(db);
  seedSqliteIfEmpty(db);

  return {
    kind: 'sqlite',
    getSection(key) {
      const row = db.prepare('SELECT value FROM site_sections WHERE key = ?').get(key);
      return row ? JSON.parse(row.value) : null;
    },
    setSection(key, value) {
      db.prepare('UPDATE site_sections SET value = ? WHERE key = ?').run(JSON.stringify(value), key);
    },
    getBranches() {
      return db.prepare('SELECT * FROM branches ORDER BY sort_order, title').all().map(mapBranch);
    },
    updateBranch(branch) {
      db.prepare(`
        UPDATE branches
        SET title = ?, label = ?, image = ?, address = ?, hours = ?, phone = ?, email = ?, map_query = ?, blurb = ?
        WHERE slug = ?
      `).run(branch.title, branch.label, branch.image, branch.address, branch.hours, branch.phone, branch.email, branch.mapQuery, branch.blurb, branch.slug);
    },
    getQuickContacts() {
      return db.prepare('SELECT * FROM quick_contacts ORDER BY sort_order, id').all().map(mapQuickContact);
    },
    updateQuickContact(contact) {
      db.prepare('UPDATE quick_contacts SET title = ?, icon = ?, lines_json = ? WHERE id = ?').run(contact.title, contact.icon, JSON.stringify(contact.lines), contact.id);
    },
    getServices() {
      return db.prepare('SELECT slug, title, icon, summary, details, sort_order FROM services ORDER BY sort_order, title').all().map(mapService);
    },
    replaceServices(items) {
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

      db.transaction((rawItems) => {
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

        currentSlugs.filter((slug) => !nextSlugs.has(slug)).forEach((slug) => removeService.run(slug));
        normalizedItems.forEach((item, index) => {
          upsertService.run(item.slug, item.title, item.icon, item.summary, item.details, index);
        });
      })(items);
    },
    getLegacyPage(key) {
      const row = db.prepare('SELECT html FROM legacy_pages WHERE key = ?').get(key);
      return row?.html ?? '';
    },
    getLegacyPages() {
      return db.prepare('SELECT key, html FROM legacy_pages ORDER BY key').all().map((row) => ({ key: row.key, html: row.html }));
    },
    updateLegacyPage(key, html) {
      db.prepare('UPDATE legacy_pages SET html = ? WHERE key = ?').run(html, key);
    },
    getNewsPosts() {
      return db.prepare('SELECT * FROM news_posts ORDER BY sort_order, title').all().map(mapNews);
    },
    getNewsPost(slug) {
      const row = db.prepare('SELECT * FROM news_posts WHERE slug = ?').get(slug);
      return row ? mapNews(row) : null;
    },
    updateNewsPost(post) {
      db.prepare(`
        UPDATE news_posts
        SET title = ?, date_label = ?, author = ?, category = ?, views = ?, likes = ?, list_image = ?, hero_image = ?, content_image = ?, excerpt = ?, intro = ?, paragraphs_json = ?
        WHERE slug = ?
      `).run(post.title, post.dateLabel, post.author, post.category, post.views, post.likes, post.listImage, post.heroImage, post.contentImage, post.excerpt, post.intro, JSON.stringify(post.paragraphs), post.slug);
    },
    replaceNewsPosts(items) {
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

      db.transaction((rawItems) => {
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

        currentSlugs.filter((slug) => !nextSlugs.has(slug)).forEach((slug) => removePost.run(slug));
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
      })(items);
    }
  };
}

const globalStore = globalThis;

export function getStore() {
  if (!globalStore.__sosMedicaStore) {
    globalStore.__sosMedicaStore = DatabaseSync ? createSqliteBackend() : createJsonBackend();
  }

  return globalStore.__sosMedicaStore;
}

export function getStoreKind() {
  return DatabaseSync ? 'sqlite' : 'json';
}
