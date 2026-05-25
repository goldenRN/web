export default function HomeHeroSection({ homePage }) {
  const slides = homePage?.heroSlides || [];

  return (
    <section className="container-fluid med-hero-section px-0">
      <div className="owl-carousel med-hero-carousel">
        {slides.map((slide, index) => (
          <article key={`${slide.title}-${index}`} className="med-hero-slide">
            <div className="med-hero-media" style={{ backgroundImage: `url('${slide.image}')` }}></div>
            <div className="container med-hero-wrap">
              <div className="row align-items-center min-vh-100">
                <div className="col-lg-7 col-xl-6">
                  <div className="med-hero-copy">
                    <span className="med-kicker">{slide.kicker}</span>
                    <h1 className="med-hero-title">{slide.title}</h1>
                    <p className="med-hero-text med-hero-lead">{slide.lead}</p>
                    <p className="med-hero-support">{slide.support}</p>
                  </div>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
