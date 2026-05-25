import Link from 'next/link';

export default function ServicesOverviewSection({ services = [] }) {
  return (
    <section className="bg-[#f8fbff] py-16 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <div className="text-sm font-semibold uppercase tracking-[0.28em] text-[#7a8fdc]">Core Services</div>
          <h2 className="mt-4 font-display text-[clamp(2.3rem,4vw,4.4rem)] font-bold leading-[1.08] tracking-tight text-[#273476]">
            Таны эрүүл мэндийг сайжруулах олон төрлийн үйлчилгээ
          </h2>
          <p className="mt-5 text-[16px] leading-8 text-slate-500">
            SOS Medica Mongolia-ийн үндсэн үйлчилгээ бүрийг нэг дор цэгцтэй, ойлгомжтой байдлаар танилцуулж байна.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {services.map((service) => (
            <Link
              key={service.slug}
              href={`/services/${service.slug}`}
              className="group rounded-[2rem] border border-[#dfe8ff] bg-white p-6 shadow-[0_18px_50px_rgba(32,48,108,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(32,48,108,0.12)]"
            >
              <div className="mb-6 h-1 w-20 rounded-full bg-[#6c88ff] transition group-hover:w-24"></div>
              <div className="mb-5 inline-flex h-20 w-20 items-center justify-center rounded-[1.6rem] bg-[#edf2ff] text-[#3346a0] shadow-inner">
                {service.icon ? <i className={`${service.icon} text-[1.9rem]`}></i> : <i className="bi bi-grid text-[1.9rem]"></i>}
              </div>
              <h3 className="text-[1.9rem] font-bold leading-tight text-[#273476]">{service.title}</h3>
              <p className="mt-4 text-[15px] leading-7 text-slate-600">
                {service.summary || 'Энэ үйлчилгээний товч танилцуулга admin хэсгээс шинэчлэгдэнэ.'}
              </p>
              <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#3346a0]">
                Дэлгэрэнгүй
                <i className="bi bi-arrow-right transition group-hover:translate-x-1"></i>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
