import MenuHero from '@/components/MenuHero';
import { getSiteContent } from '@/lib/content';

export const metadata = { title: 'SOS Medica Mongolia | Холбоо барих' };
export const dynamic = 'force-dynamic';

function BranchCard({ branch }) {
  const mapHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(branch.mapQuery)}`;
  const mapEmbed = `https://www.google.com/maps?q=${encodeURIComponent(branch.mapQuery)}&output=embed`;

  return (
    <article className="overflow-hidden rounded-[2rem] border border-[#e8eeff] bg-white shadow-[0_24px_60px_rgba(48,68,150,0.08)] md:rounded-[2.4rem]">
      <div className="relative">
        <img src={branch.image} alt={branch.title} className="h-[220px] w-full object-cover object-center sm:h-[260px] md:h-[300px]" />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(15,33,91,0.06)_0%,rgba(15,33,91,0.28)_100%)]"></div>
        <div className="absolute left-4 top-4 sm:left-6 sm:top-6">
          <span className="inline-flex rounded-full bg-white/92 px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.18em] text-[#4d69cf] shadow-sm">{branch.label}</span>
        </div>
      </div>

      <div className="grid gap-6 p-5 sm:gap-8 sm:p-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          <h2 className="font-display text-[2rem] font-bold leading-tight tracking-tight text-[#273476] sm:text-[2.25rem]">{branch.title}</h2>
          <p className="mt-4 text-[16px] leading-8 text-[#6e7da8] sm:text-[17px]">{branch.blurb}</p>

          <div className="mt-6 space-y-4 text-[15px] text-[#3f4c74]">
            <div className="flex items-start gap-3"><i className="bi bi-geo-alt-fill mt-1 text-[#4d69cf]"></i><span>{branch.address}</span></div>
            <div className="flex items-start gap-3"><i className="bi bi-clock-fill mt-1 text-[#4d69cf]"></i><span>{branch.hours}</span></div>
            <div className="flex items-start gap-3"><i className="bi bi-telephone-fill mt-1 text-[#4d69cf]"></i><a href={`tel:${branch.phone.replace(/[^\d+]/g, '')}`} className="transition hover:text-[#273476]">{branch.phone}</a></div>
            <div className="flex items-start gap-3"><i className="bi bi-envelope-fill mt-1 text-[#4d69cf]"></i><a href={`mailto:${branch.email}`} className="transition hover:text-[#273476]">{branch.email}</a></div>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <a href={mapHref} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#273476] px-5 py-3 text-[15px] font-semibold text-white transition hover:bg-[#1f2f72]">
              <i className="bi bi-map"></i>
              Газрын зураг нээх
            </a>
            <a href={`tel:${branch.phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-2 rounded-full border border-[#cad7ff] px-5 py-3 text-[15px] font-semibold text-[#3b56bc] transition hover:border-[#9fb5ff] hover:bg-[#f6f8ff]">
              <i className="bi bi-telephone"></i>
              Холбогдох
            </a>
          </div>
        </div>

        <div className="space-y-4">
          <div className="overflow-hidden rounded-[1.7rem] border border-[#dbe5ff] bg-[linear-gradient(180deg,#f8faff_0%,#eef3ff_100%)] p-3 shadow-[0_18px_40px_rgba(74,102,217,0.08)]">
            <div className="rounded-[1.3rem] border border-white/70 bg-white/90 p-4 backdrop-blur-sm">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.18em] text-[#6b85e4]"><i className="bi bi-pin-map"></i>Map Preview</div>
                  <p className="mt-2 text-[14px] leading-6 text-[#66759f]">{branch.title}</p>
                </div>
                <span className="rounded-full bg-[#edf2ff] px-3 py-1 text-[12px] font-semibold text-[#4d69cf]">Live</span>
              </div>
              <iframe title={`${branch.title} map`} src={mapEmbed} className="h-[220px] w-full rounded-[1rem] border-0 sm:h-[250px]" loading="lazy" referrerPolicy="no-referrer-when-downgrade"></iframe>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#f6f8ff] px-4 py-3"><div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7a8fdc]">Утас</div><div className="mt-1 text-[13px] font-semibold text-[#273476]">{branch.phone}</div></div>
                <div className="rounded-2xl bg-[#f6f8ff] px-4 py-3"><div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7a8fdc]">Цаг</div><div className="mt-1 text-[13px] font-semibold text-[#273476]">09:00 - 18:00</div></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

function QuickContactCard({ item }) {
  return (
    <div className="rounded-[1.6rem] border border-[#e8eeff] bg-white p-7 shadow-[0_18px_44px_rgba(48,68,150,0.06)]">
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#edf2ff] text-[#4d69cf]"><i className={`bi ${item.icon} text-[1.35rem]`}></i></div>
        <div><h3 className="font-display text-[1.55rem] font-bold text-[#273476]">{item.title}</h3></div>
      </div>
      <div className="mt-5 space-y-2 text-[16px] leading-7 text-[#66759f]">
        {item.lines.map((line) => (<p key={line}>{line}</p>))}
      </div>
    </div>
  );
}

export default async function ContactPage() {
  const site = await getSiteContent();

  return (
    <>
      <MenuHero title="Холбоо барих" />
      <section className="bg-[#fbfcff] px-4 py-20 sm:px-6 xl:px-0">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-4xl text-center">
            <span className="inline-flex rounded-full bg-[#edf2ff] px-5 py-2 text-[13px] font-semibold uppercase tracking-[0.18em] text-[#4d69cf]">{site.contactPage.eyebrow}</span>
            <h1 className="mt-6 font-display text-[clamp(2.8rem,5vw,4.6rem)] font-bold leading-[1.02] tracking-tight text-[#273476]">{site.contactPage.title}</h1>
            <p className="mt-6 text-[19px] leading-9 text-[#7b88ae]">{site.contactPage.description}</p>
          </div>

          <div className="mt-14 space-y-8 sm:mt-16 sm:space-y-10">
            {site.branches.map((branch) => (<BranchCard key={branch.slug} branch={branch} />))}
          </div>

          <div className="mt-16 grid gap-6 lg:grid-cols-3">
            {site.quickContacts.map((item) => (<QuickContactCard key={item.title} item={item} />))}
          </div>
        </div>
      </section>
    </>
  );
}
