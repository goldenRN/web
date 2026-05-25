import LegacyContent from '@/components/LegacyContent';
import MenuHero from '@/components/MenuHero';
import { getManagedRouteContent } from '@/lib/content';

export const metadata = { title: 'SOS Medica Mongolia | Гишүүнчлэл' };
export const dynamic = 'force-dynamic';

export default async function MembershipPage() {
  return (
    <>
      <MenuHero title="Гишүүнчлэл" />
      <LegacyContent html={await getManagedRouteContent('membership')} />
    </>
  );
}
