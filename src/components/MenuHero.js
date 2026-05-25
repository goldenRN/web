export default function MenuHero({ title }) {
  return (
    <section className="relative overflow-hidden">
      <img
        src="/img/ss.png"
        alt={title}
        className="h-[220px] w-full object-cover object-center md:h-[280px]"
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(245,248,255,0.78)_0%,rgba(245,248,255,0.62)_38%,rgba(245,248,255,0.45)_100%)]"></div>
      <div className="absolute left-0 top-0 h-full w-36 rounded-br-[10rem] bg-[#8fd1ff]/35"></div>
      <div className="absolute bottom-0 left-0 h-3 w-full bg-[#8dc8ff]"></div>
      <div className="absolute bottom-0 left-[22%] h-3 w-[34%] bg-[#273476]"></div>

      <div className="absolute inset-0 flex items-center">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="max-w-4xl">
            <h1 className="font-display text-[clamp(3.2rem,4.8vw,5.2rem)] font-bold leading-[0.95] tracking-tight text-[#273476]">
              {title}
            </h1>
          </div>
        </div>
      </div>
    </section>
  );
}
