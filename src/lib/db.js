import 'server-only';
import { mkdirSync, readFileSync } from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';
import { routeContentMap } from '@/lib/generatedLegacyContent';

const dataDir = path.join(process.cwd(), 'data');
const dbPath = path.join(dataDir, 'cms.sqlite');
const siteSeedPath = path.join(process.cwd(), 'content', 'site.json');
const newsSeedPath = path.join(process.cwd(), 'content', 'news.json');
const PAGE_BANNER_PATTERN = /<div class=\"page-banner[\s\S]*?<\/div>\s*/;

function stripLegacyPageBanner(html) {
  return html.replace(PAGE_BANNER_PATTERN, '');
}

function readSeed(filePath) {
  return JSON.parse(readFileSync(filePath, 'utf8'));
}

function createDb() {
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

function seedIfEmpty(db) {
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

  const branchCount = db.prepare('SELECT COUNT(*) AS count FROM branches').get().count;
  if (branchCount === 0) {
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

  const quickContactCount = db.prepare('SELECT COUNT(*) AS count FROM quick_contacts').get().count;
  if (quickContactCount === 0) {
    const insertQuickContact = db.prepare(`
      INSERT INTO quick_contacts (title, icon, lines_json, sort_order)
      VALUES (?, ?, ?, ?)
    `);
    siteSeed.quickContacts.forEach((contact, index) => {
      insertQuickContact.run(contact.title, contact.icon, JSON.stringify(contact.lines), index);
    });
  }

  const serviceCount = db.prepare('SELECT COUNT(*) AS count FROM services').get().count;
  if (serviceCount === 0) {
    const insertService = db.prepare('INSERT INTO services (slug, title, icon, summary, details, sort_order) VALUES (?, ?, ?, ?, ?, ?)');
    siteSeed.services.forEach((service, index) => {
      insertService.run(
        service.slug,
        service.title,
        service.icon || '',
        service.summary || '',
        service.details || '',
        index
      );
    });
  } else {
    const updateSeededService = db.prepare(`
      UPDATE services
      SET title = ?, icon = ?, summary = ?, details = ?
      WHERE slug = ? AND (
        COALESCE(title, '') = '' OR
        COALESCE(icon, '') = '' OR
        COALESCE(summary, '') = '' OR
        COALESCE(details, '') = ''
      )
    `);

    siteSeed.services.forEach((service) => {
      updateSeededService.run(
        service.title,
        service.icon || '',
        service.summary || '',
        service.details || '',
        service.slug
      );
    });
  }

  const legacyPageCount = db.prepare('SELECT COUNT(*) AS count FROM legacy_pages').get().count;
  if (legacyPageCount === 0) {
    const insertLegacyPage = db.prepare('INSERT INTO legacy_pages (key, html) VALUES (?, ?)');
    ['about', 'services', 'membership', 'careers'].forEach((key) => {
      insertLegacyPage.run(key, stripLegacyPageBanner(routeContentMap[key]));
    });
  }

  const newsCount = db.prepare('SELECT COUNT(*) AS count FROM news_posts').get().count;
  if (newsCount === 0) {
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

const globalDb = globalThis;

export function getDb() {
  if (!globalDb.__sosMedicaDb) {
    const db = createDb();
    runMigrations(db);
    seedIfEmpty(db);
    globalDb.__sosMedicaDb = db;
  } else {
    runMigrations(globalDb.__sosMedicaDb);
    seedIfEmpty(globalDb.__sosMedicaDb);
  }
  return globalDb.__sosMedicaDb;
}
