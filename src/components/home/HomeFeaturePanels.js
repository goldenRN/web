export default function HomeFeaturePanels({ homePage }) {
  const panels = homePage?.featurePanels || [];

  return (
    <section className="container-fluid med-feature-strip-wrap">
      <div className="container">
        <div className="row g-4 med-feature-strip">
          {panels.map((panel, index) => (
            <div key={`${panel.title}-${index}`} className="col-lg-4 col-md-6">
              <article className={`med-feature-card med-feature-${panel.tone} h-100`}>
                <div className="med-feature-icon"><i className={panel.icon}></i></div>
                <h4>{panel.title}</h4>
                {panel.hours?.length ? (
                  <ul className="list-unstyled mb-3 med-hours-list">
                    {panel.hours.map((item) => (
                      <li key={`${item.label}-${item.value}`}><span>{item.label}</span><strong>{item.value}</strong></li>
                    ))}
                  </ul>
                ) : (
                  <p>{panel.body}</p>
                )}
                <a href={panel.linkHref}>{panel.linkLabel}</a>
              </article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
