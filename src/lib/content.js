import 'server-only';
import { unstable_noStore as noStore } from 'next/cache';
import { getStore } from '@/lib/db';

export async function getSiteContent() {
  noStore();
  const store = getStore();
  return {
    header: store.getSection('header'),
    footer: store.getSection('footer'),
    homePage: store.getSection('homePage'),
    contactPage: store.getSection('contactPage'),
    branches: store.getBranches(),
    quickContacts: store.getQuickContacts(),
    services: store.getServices()
  };
}

export async function getNewsPosts() {
  noStore();
  return getStore().getNewsPosts();
}

export async function getNewsPost(slug) {
  noStore();
  return getStore().getNewsPost(slug);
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

export async function getManagedRouteContent(key) {
  noStore();
  return getStore().getLegacyPage(key);
}

export async function getManagedRouteContents() {
  noStore();
  return getStore().getLegacyPages();
}

export async function updateSiteSection(key, value) {
  getStore().setSection(key, value);
}

export async function updateBranch(branch) {
  getStore().updateBranch(branch);
}

export async function updateQuickContact(contact) {
  getStore().updateQuickContact(contact);
}

export async function updateNewsPost(post) {
  getStore().updateNewsPost(post);
}

export async function replaceNewsPosts(items) {
  getStore().replaceNewsPosts(items);
}

export async function updateManagedRouteContent(key, html) {
  getStore().updateLegacyPage(key, html);
}

export async function replaceServiceItems(items) {
  getStore().replaceServices(items);
}
