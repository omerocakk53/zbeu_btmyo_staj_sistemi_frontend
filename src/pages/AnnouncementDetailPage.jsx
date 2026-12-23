import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getAnnouncementById } from '../services/announcements.service.js';

const dateFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export default function AnnouncementDetailPage() {
  const { id } = useParams();
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setError('');
    getAnnouncementById(id)
      .then((data) => {
        if (active) setNotice(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <main className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6">
      <Link to="/duyurular" className="text-[0.875rem] underline-offset-4">
        ← Duyurulara dön
      </Link>

      {error && (
        <div role="alert" className="mt-6 border border-crimson bg-surface px-5 py-4 text-crimson">
          {error}
        </div>
      )}

      {!error && !notice && (
        <div className="mt-6 bg-surface border border-line px-6 py-10 text-muted" aria-busy="true">
          Yükleniyor…
        </div>
      )}

      {notice && (
        <article className="mt-6 bg-surface border border-line px-6 py-8 sm:px-10">
          <div className="mono-data flex flex-wrap gap-x-4 gap-y-1 text-muted">
            {notice.publishedAt && <span>{dateFormatter.format(new Date(notice.publishedAt))}</span>}
            {notice.documentNo && <span>{notice.documentNo}</span>}
            <span>{notice.category}</span>
          </div>
          <h1 className="mt-3 mb-5 text-[1.875rem] font-semibold leading-tight tracking-[-0.02em] text-ink">
            {notice.title}
          </h1>
          <p className="mt-0 mb-6 text-[1.0625rem] leading-relaxed text-ink">{notice.summary}</p>
          {notice.body && (
            <div className="border-t border-line pt-5 whitespace-pre-line text-[0.9375rem] leading-relaxed text-muted">
              {notice.body}
            </div>
          )}
          {notice.link && (
            <p className="mt-5 mb-0">
              <a href={notice.link} target="_blank" rel="noreferrer" className="font-medium">
                İlgili belge veya bağlantı
              </a>
            </p>
          )}
        </article>
      )}
    </main>
  );
}
