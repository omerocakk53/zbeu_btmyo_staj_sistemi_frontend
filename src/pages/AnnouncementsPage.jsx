import { useEffect, useState } from 'react';
import { getAnnouncements } from '../services/announcements.service.js';
import NoticeRow from '../components/NoticeRow.jsx';

const categories = [
  { value: '', label: 'Tümü' },
  { value: 'duyuru', label: 'Duyuru' },
  { value: 'haber', label: 'Haber' },
  { value: 'bilgilendirme', label: 'Bilgilendirme' },
  { value: 'yonetmelik', label: 'Yönetmelik' },
];

export default function AnnouncementsPage() {
  const [category, setCategory] = useState('');
  const [notices, setNotices] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setError('');
    getAnnouncements(category ? { category, limit: 50 } : { limit: 50 })
      .then((data) => {
        if (active) setNotices(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, [category]);

  return (
    <main className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6">
      <div className="mb-6 border-b border-line pb-5">
        <h1 className="m-0 text-[2rem] font-semibold tracking-[-0.02em] text-ink">Duyurular</h1>
        <p className="mt-2 mb-0 text-muted">
          Staj süreçlerine ait yayımlanmış tüm duyuru, haber ve bilgilendirmeler.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Duyuru türü">
        {categories.map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={category === item.value}
            onClick={() => setCategory(item.value)}
            className={`border px-3.5 py-1.5 text-[0.875rem] transition-colors ${
              category === item.value
                ? 'border-navy bg-navy text-white'
                : 'border-line bg-surface text-muted hover:border-muted hover:text-navy'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && (
        <div role="alert" className="border border-crimson bg-surface px-5 py-4 text-crimson">
          Duyurular yüklenemedi: {error}
        </div>
      )}

      {!error && notices === null && (
        <div className="bg-surface border border-line px-6 py-10 text-muted" aria-busy="true">
          Yükleniyor…
        </div>
      )}

      {!error && notices?.length === 0 && (
        <div className="bg-surface border border-line px-6 py-10 text-muted">
          Bu kategoride yayımlanmış duyuru bulunmuyor.
        </div>
      )}

      {!error && notices?.length > 0 && (
        <div className="bg-surface border border-line">
          {notices.map((notice) => (
            <NoticeRow key={notice._id} notice={notice} />
          ))}
        </div>
      )}
    </main>
  );
}
