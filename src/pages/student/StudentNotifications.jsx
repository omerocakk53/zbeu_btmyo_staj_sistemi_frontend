import { useEffect, useState } from 'react';
import { getNotifications, markAllRead, markRead } from '../../services/notifications.service.js';

export default function StudentNotifications() {
  const [items, setItems] = useState([]);
  useEffect(() => { getNotifications().then(setItems).catch(() => {}); }, []);

  async function readAll() { await markAllRead(); setItems((xs) => xs.map((x) => ({ ...x, isRead: true }))); }
  async function readOne(id) { await markRead(id); setItems((xs) => xs.map((x) => x._id === id ? { ...x, isRead: true } : x)); }

  return (
    <section className="bg-surface border border-line">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
        <h2 className="m-0 text-[1rem] font-semibold text-ink">Bildirimler</h2>
        <button type="button" className="text-[0.875rem] font-medium text-blue underline-offset-4 hover:text-navy" onClick={readAll}>Tümünü okundu yap</button>
      </div>
      <ul className="m-0 list-none p-0">
        {items.map((n) => (
          <li key={n._id} className={`border-b border-line px-5 py-4 last:border-b-0 ${n.isRead ? '' : 'bg-pinned'}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-medium text-ink">{n.title}</div>
                <div className="mt-1 text-[0.875rem] text-muted">{n.message}</div>
              </div>
              {!n.isRead && <button type="button" className="shrink-0 text-[0.8125rem] text-blue underline-offset-4" onClick={() => readOne(n._id)}>Okundu</button>}
            </div>
          </li>
        ))}
        {items.length === 0 && <li className="px-5 py-6 text-muted">Bildirim yok.</li>}
      </ul>
    </section>
  );
}
