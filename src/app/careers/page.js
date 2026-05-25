import LegacyContent from '@/components/LegacyContent';
import MenuHero from '@/components/MenuHero';
import { getManagedRouteContent } from '@/lib/content';

export const metadata = { title: 'SOS Medica Mongolia | Ажлын байр' };
export const dynamic = 'force-dynamic';

export default async function CareersPage() {
  return (
    <>
      <MenuHero title="Ажлын байр" />
      <LegacyContent html={await getManagedRouteContent('careers')} />
    </>
  );
}
