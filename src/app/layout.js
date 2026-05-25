import './globals.css';
import AppFrame from '@/components/AppFrame';
import SiteBehavior from '@/components/SiteBehavior';
import { getSiteContent } from '@/lib/content';

export const metadata = {
  title: 'SOS Medica Mongolia',
  description: 'SOS Medica Mongolia Next.js site'
};

export default async function RootLayout({ children }) {
  const site = await getSiteContent();

  return (
    <html lang="mn">
      <head>
        <link rel="icon" href="/img/sosmedicalogo.png" />
        <link rel="preconnect" href="https://fonts.gstatic.com" />
        <link href="https://fonts.googleapis.com/css2?family=Roboto+Condensed:wght@400;700&family=Roboto:wght@400;700&display=swap" rel="stylesheet" />
        <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.0/css/all.min.css" rel="stylesheet" />
        <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.4.1/font/bootstrap-icons.css" rel="stylesheet" />
        <link href="/styles/bootstrap.min.css" rel="stylesheet" />
        <link href="/styles/site.css" rel="stylesheet" />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <AppFrame site={site}>{children}</AppFrame>
        <SiteBehavior />
      </body>
    </html>
  );
}
