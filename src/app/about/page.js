import LegacyContent from '@/components/LegacyContent';
import MenuHero from '@/components/MenuHero';
import { getManagedRouteContent } from '@/lib/content';

export const metadata = { title: 'SOS Medica Mongolia | Бидний тухай' };
export const dynamic = 'force-dynamic';

export default async function AboutPage() {
  return (
    <>
      <MenuHero title="Бидний тухай" />
      <LegacyContent html={await getManagedRouteContent('about')} />
    </>
  );
}
