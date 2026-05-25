import LegacyContent from '@/components/LegacyContent';
import MenuHero from '@/components/MenuHero';
import { getLegacyServiceContent, hasLegacyServiceContent } from '@/lib/legacyHtml';
import { getServiceItem, getServiceSlugs, getServiceTitleMap } from '@/lib/content';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

export async function generateStaticParams() {
  const slugs = await getServiceSlugs();
  return slugs.map((slug) => ({ slug }));
}

export default async function ServiceDetailPage({ params }) {
  const { slug } = await params;
  const slugs = await getServiceSlugs();
  if (!slugs.includes(slug)) notFound();
  const titleMap = await getServiceTitleMap();
  const service = await getServiceItem(slug);

  if (!service) notFound();

  return (
    <>
      <MenuHero title={titleMap[slug] ?? 'Үйлчилгээ'} />
      {hasLegacyServiceContent(slug) ? (
        <LegacyContent html={getLegacyServiceContent(slug)} />
      ) : (
        <section className="bg-[#f8fbff] py-16 sm:py-20">
          <div className="mx-auto max-w-[1040px] px-4 sm:px-6 lg:px-8">
            <div className="rounded-[2rem] border border-[#dfe8ff] bg-white p-8 shadow-[0_18px_50px_rgba(32,48,108,0.08)] sm:p-10">
              <div className="inline-flex h-20 w-20 items-center justify-center rounded-[1.6rem] bg-[#edf2ff] text-[#3346a0]">
                {service.icon ? <i className={`${service.icon} text-[1.9rem]`}></i> : <i className="bi bi-grid text-[1.9rem]"></i>}
              </div>
              <h1 className="mt-6 font-display text-[clamp(2.4rem,4vw,4.2rem)] font-bold leading-[1.08] tracking-tight text-[#273476]">
                {service.title}
              </h1>
              {service.summary ? (
                <p className="mt-5 text-[18px] leading-8 text-slate-600">{service.summary}</p>
              ) : null}
              <div className="mt-8 space-y-5 text-[16px] leading-8 text-slate-600">
                {(service.details || '')
                  .split(/\n{2,}/)
                  .map((paragraph) => paragraph.trim())
                  .filter(Boolean)
                  .map((paragraph, index) => (
                    <p key={`${service.slug}-paragraph-${index}`}>{paragraph}</p>
                  ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
