import { homeContent, routeContentMap, serviceContentMap } from '@/lib/generatedLegacyContent';

const PAGE_BANNER_PATTERN = /<div class=\"page-banner[\s\S]*?<\/div>\s*/;
const HOME_HERO_PATTERN = /<section class=\"container-fluid med-hero-section px-0\">[\s\S]*?<\/section>\s*/;
const HOME_FEATURE_PATTERN = /<section class=\"container-fluid med-feature-strip-wrap\">[\s\S]*?<\/section>\s*/;
const HOME_NEWS_SECTION_PATTERN = /<section class=\"container-fluid py-5 med-section med-news-block\">[\s\S]*?<\/section>\s*/;

function stripLegacyPageBanner(html) {
  return html.replace(PAGE_BANNER_PATTERN, '');
}

export function getLegacyRouteContent(routeKey) {
  const html = routeContentMap[routeKey];
  if (!html) throw new Error(`Unknown legacy route: ${routeKey}`);
  return stripLegacyPageBanner(html);
}

export function getLegacyServiceContent(slug) {
  const html = serviceContentMap[slug];
  if (!html) throw new Error(`Unknown service slug: ${slug}`);
  return stripLegacyPageBanner(html);
}

export function hasLegacyServiceContent(slug) {
  return Boolean(serviceContentMap[slug]);
}

export function getLegacyHomeContent() {
  return homeContent;
}

export function getLegacyHomeBodyContent() {
  return homeContent
    .replace(HOME_HERO_PATTERN, '')
    .replace(HOME_FEATURE_PATTERN, '')
    .replace(HOME_NEWS_SECTION_PATTERN, '');
}
