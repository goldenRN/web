import Link from 'next/link';

export default function Footer({ site }) {
  const branches = site.branches;

  return (
    <>
      <footer className="relative mt-20 overflow-hidden bg-[#1b2950] text-white">
        <div className="absolute inset-0 bg-[#1b2950]"></div>
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 xl:px-8">
          <div className="flex flex-col items-center border-b border-white/12 pb-10 text-center">
            <div className="relative mb-5 flex min-h-[150px] w-full max-w-[450px] items-center justify-center overflow-hidden rounded-[2rem] bg-white/52 shadow-[0_14px_34px_rgba(13,24,48,0.18)]">
              <img src="/img/sosmedicalogo.png" alt="SOS Medica Mongolia" className="relative z-10 h-20 w-auto drop-shadow-[0_10px_18px_rgba(27,41,80,0.18)]" />
              <img src="/img/quality_footer_logos.png" alt="" aria-hidden="true" className="relative ml-10 h-20 w-auto drop-shadow-[0_10px_18px_rgba(27,41,80,0.18)]" />
            </div>
            <p className="max-w-2xl text-[15px] leading-7 text-white">{site.footer.description}</p>
          </div>
          <div className="grid gap-10 py-10 lg:grid-cols-3">
            {branches.map((branch) => (
              <div key={branch.slug} className="text-left">
                <h5 className="mb-4 font-display text-[1.55rem] font-bold tracking-tight text-white">{branch.title}</h5>
                <div className="space-y-3 text-[14px] leading-6 text-white">
                  <a href={`tel:${branch.phone.replace(/[^\d+]/g, '')}`} className="flex items-start gap-3 text-white transition hover:opacity-80">
                    <i className="bi bi-telephone mt-1 text-white"></i>
                    <span>{branch.phone}</span>
                  </a>
                  <a href={`mailto:${branch.email}`} className="flex items-start gap-3 text-white transition hover:opacity-80">
                    <i className="bi bi-envelope mt-1 text-white"></i>
                    <span>{branch.email}</span>
                  </a>
                  <div className="flex items-start gap-3 text-white">
                    <i className="bi bi-geo-alt mt-1 text-white"></i>
                    <span>{branch.address}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-2 border-t border-white/12 pt-4 text-center text-[12px] text-white md:flex-row md:items-center md:justify-between md:text-left">
            <p>&copy; <Link href="/" className="text-white hover:opacity-80">SOS Medica Mongolia</Link>. All Rights Reserved.</p>
            <p>{site.footer.tagline}</p>
          </div>
        </div>
      </footer>
      <a
        href="https://chat.sosmedica.mn"
        aria-label="Open SOS Medica chat"
        className="fixed right-5 bottom-5 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-white text-[var(--brand)] shadow-[0_16px_30px_rgba(15,23,42,0.18)] ring-1 ring-slate-200/80 transition hover:-translate-y-0.5 hover:bg-[var(--brand-soft)]"
      >
        <i className="bi bi-chat-dots-fill text-lg"></i>
      </a>
      <a
        href="#"
        aria-label="Back to top"
        className="back-to-top fixed right-5 bottom-[6.5rem] z-40 h-12 w-12 rounded-full bg-[var(--brand)] text-white shadow-[0_16px_30px_rgba(61,79,170,0.35)] transition hover:-translate-y-0.5 hover:bg-[var(--brand-dark)] sm:bottom-[7rem]"
        style={{ right: '1.25rem', bottom: '7rem' }}
      >
        <i className="bi bi-arrow-up text-lg"></i>
      </a>
    </>
  );
}
