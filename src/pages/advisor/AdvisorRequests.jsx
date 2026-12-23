import { useEffect, useState } from 'react';
import { listRequests, reviewRequest } from '../../services/requests.service.js';

export default function AdvisorRequests() {
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState('');
  function load() { listRequests().then(setItems).catch((e) => setMsg(e.message)); }
  useEffect(() => { load(); }, []);

  async function act(id, action) {
    try { await reviewRequest(id, { action, advisorNote: '' }); setMsg('İşlem uygulandı.'); load(); } catch (e) { setMsg(e.message); }
  }

  return (
    <section className="bg-surface border border-line">
      <div className="border-b border-line px-5 py-3.5"><h2 className="m-0 text-[1rem] font-semibold text-ink">Talepler</h2>{msg && <p className="mt-2 mb-0 text-[0.875rem] text-muted">{msg}</p>}</div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[0.875rem]">
          <thead><tr className="border-b border-line text-left text-muted"><th className="px-4 py-3">Öğrenci</th><th className="px-4 py-3">Tür</th><th className="px-4 py-3">Başlık</th><th className="px-4 py-3">Durum</th><th className="px-4 py-3">İşlem</th></tr></thead>
          <tbody>
            {items.map((r) => (
              <tr key={r._id} className="border-b border-line last:border-b-0">
                <td className="px-4 py-3">{r.userId?.fullName || '—'}</td>
                <td className="px-4 py-3">{r.requestType}</td>
                <td className="px-4 py-3">{r.title}</td>
                <td className="px-4 py-3">{r.status}</td>
                <td className="px-4 py-3">{r.status === 'pending' ? <div className="flex gap-2"><button type="button" className="text-blue" onClick={() => act(r._id,'approve')}>Onayla</button><button type="button" className="text-crimson" onClick={() => act(r._id,'reject')}>Reddet</button></div> : '—'}</td>
              </tr>
            ))}
            {items.length === 0 && <tr><td className="px-4 py-5 text-muted" colSpan={5}>Talep yok.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
