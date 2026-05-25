import MenuHero from '@/components/MenuHero';
import ServicesOverviewSection from '@/components/services/ServicesOverviewSection';
import { getServiceItems } from '@/lib/content';

export const metadata = { title: 'SOS Medica Mongolia | Үйлчилгээ' };
export const dynamic = 'force-dynamic';

export default async function ServicesPage() {
  return (
    <>
      <MenuHero title="Үйлчилгээ" />
      <ServicesOverviewSection services={await getServiceItems()} />
    </>
  );
}
