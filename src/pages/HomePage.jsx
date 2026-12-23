import { useEffect, useState } from 'react';
import { getAnnouncements } from '../services/announcements.service.js';
import NoticeRow from '../components/NoticeRow.jsx';
import EntryPanel from '../components/EntryPanel.jsx';

export default function HomePage() {
  const [notices, setNotices] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setError('');
    getAnnouncements({ limit: 8 })
      .then((data) => {
        if (active) setNotices(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        <section>
          <div className="mb-6 border-b border-line pb-5">
            <p className="mono-data m-0 mb-2 text-muted">2026 Yaz Dönemi · BTMYO Staj Koordinatörlüğü</p>
            <h1 className="m-0 text-[2rem] font-semibold tracking-[-0.02em] text-ink sm:text-[2.5rem]">
              Staj duyuruları ve bilgilendirmeler
            </h1>
            <p className="mt-3 mb-0 max-w-[62ch] text-muted">
              Zorunlu ve yaz stajına ilişkin güncel duyurular, başvuru ve evrak takvimi,
              yönetmelik bilgilendirmeleri bu sayfada yayımlanır.
            </p>
          </div>

          {error && (
            <div role="alert" className="border border-crimson bg-surface px-5 py-4 text-crimson">
              Duyurular yüklenemedi: {error}
            </div>
          )}

          {!error && notices === null && (
            <div className="bg-surface border border-line" aria-busy="true">
              {[1, 2, 3].map((n) => (
                <div key={n} className="border-b border-line px-6 py-5 last:border-b-0">
                  <div className="h-3 w-28 bg-line" />
                  <div className="mt-3 h-5 w-3/4 bg-line/70" />
                  <div className="mt-3 h-3 w-full bg-line/50" />
                </div>
              ))}
            </div>
          )}

          {!error && notices?.length === 0 && (
            <div className="bg-surface border border-line px-6 py-10 text-muted">
              Yayımlanmış staj duyurusu bulunmuyor.
            </div>
          )}

          {!error && notices?.length > 0 && (
            <div className="bg-surface border border-line">
              {notices.map((notice) => (
                <NoticeRow key={notice._id} notice={notice} />
              ))}
            </div>
          )}
        </section>

        <EntryPanel />
      </div>
    </main>
  );
}
