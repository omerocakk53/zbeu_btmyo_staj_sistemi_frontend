import { Link } from 'react-router-dom';

const dateFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

export default function NoticeRow({ notice }) {
  const dateLabel = notice.publishedAt ? dateFormatter.format(new Date(notice.publishedAt)) : '';

  return (
    <article
      className={`grid gap-4 border-b border-line px-5 py-5 sm:grid-cols-[150px_1fr] sm:px-6 ${
        notice.isPinned ? 'bg-pinned' : 'bg-surface'
      }`}
    >
      <div className="mono-data text-muted">
        <div className="text-ink">{dateLabel}</div>
        {notice.documentNo && <div className="mt-1 text-[0.75rem]">{notice.documentNo}</div>}
      </div>

      <div>
        <div className="mb-1 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[0.8125rem] text-muted">
          <span className="font-medium text-navy">{notice.category}</span>
          {notice.isPinned && <span className="font-semibold text-navy">Resmi duyuru</span>}
        </div>
        <h3 className="m-0 text-[1.0625rem] font-semibold leading-snug text-ink">
          {notice.title}
        </h3>
        <p className="mt-2 mb-3 text-[0.9375rem] text-muted">{notice.summary}</p>
        <Link
          to={`/duyurular/${notice._id}`}
          className="text-[0.875rem] font-medium text-blue underline decoration-blue/40 underline-offset-4 hover:text-navy hover:decoration-navy"
        >
          Ayrıntıları oku
        </Link>
      </div>
    </article>
  );
}
