import LegacyContent from '@/components/LegacyContent';
import HomeFeaturePanels from '@/components/home/HomeFeaturePanels';
import HomeHeroSection from '@/components/home/HomeHeroSection';
import HomeNewsSection from '@/components/news/HomeNewsSection';
import { getSiteContent } from '@/lib/content';
import { getLegacyHomeBodyContent } from '@/lib/legacyHtml';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const site = await getSiteContent();
  const homeContent = getLegacyHomeBodyContent();

  return (
    <>
      <HomeHeroSection homePage={site.homePage} />
      <HomeFeaturePanels homePage={site.homePage} />
      <LegacyContent html={homeContent} />
      <HomeNewsSection />
    </>
  );
}
