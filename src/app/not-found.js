import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="container-fluid py-5">
      <div className="container py-5 text-center">
        <div className="page-banner mx-auto" style={{ maxWidth: '760px' }}>
          <span className="section-label">404</span>
          <h1 className="display-4 mb-3">Хуудас олдсонгүй</h1>
          <p className="lead mb-4">Хүссэн хуудас шилжсэн эсвэл байхгүй байна. Гол цэснээс үргэлжлүүлээрэй.</p>
          <Link href="/" className="btn btn-primary rounded-pill px-5 py-3">Нүүр хуудас</Link>
        </div>
      </div>
    </section>
  );
}
