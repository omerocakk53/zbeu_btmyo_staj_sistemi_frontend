import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main className="mx-auto max-w-[1180px] px-4 py-16 sm:px-6">
      <p className="mono-data m-0 text-muted">404</p>
      <h1 className="mt-2 mb-3 text-[2rem] font-semibold text-ink">Sayfa bulunamadı</h1>
      <p className="mt-0 mb-6 text-muted">Aradığınız sayfa taşınmış veya mevcut değil.</p>
      <Link to="/" className="btn-primary no-underline">Ana sayfaya dön</Link>
    </main>
  );
}
