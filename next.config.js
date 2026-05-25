/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      { source: '/index.html', destination: '/', permanent: true },
      { source: '/about.html', destination: '/about', permanent: true },
      { source: '/service.html', destination: '/services', permanent: true },
      { source: '/blog.html', destination: '/news', permanent: true },
      { source: '/detail.html', destination: '/news/laboratory-accreditation', permanent: true },
      { source: '/price.html', destination: '/membership', permanent: true },
      { source: '/team.html', destination: '/careers', permanent: true },
      { source: '/contact.html', destination: '/contact', permanent: true },
      { source: '/service-family-medicine.html', destination: '/services/family-medicine', permanent: true },
      { source: '/service-paediatric.html', destination: '/services/paediatric', permanent: true },
      { source: '/service-emergency.html', destination: '/services/emergency', permanent: true },
      { source: '/service-laboratory.html', destination: '/services/laboratory', permanent: true },
      { source: '/service-pharmacy.html', destination: '/services/pharmacy', permanent: true },
      { source: '/service-remote-site.html', destination: '/services/remote-site', permanent: true },
      { source: '/service-dental.html', destination: '/services/dental', permanent: true },
      { source: '/service-rehabilitation.html', destination: '/services/rehabilitation', permanent: true },
      { source: '/service-diagnostics.html', destination: '/services/diagnostics', permanent: true },
      { source: '/service-first-aid-training.html', destination: '/services/first-aid-training', permanent: true },
      { source: '/service-occupational-health.html', destination: '/services/occupational-health', permanent: true }
    ];
  }
};

module.exports = nextConfig;
