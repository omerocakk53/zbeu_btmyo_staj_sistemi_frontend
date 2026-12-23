import { useEffect, useState } from 'react';
import { listApplications, reviewApplication } from '../../services/applications.service.js';

export default function AdvisorApplications() {
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState('');

  function load() { listApplications().then(setItems).catch((e) => setMsg(e.message)); }
  useEffect(() => { load(); }, []);

  async function act(id, action) {
    const note = window.prompt(action === 'approve' ? 'Onay notu (opsiyonel)' : 'Gerekçe / not', '') || '';
    try {
      await reviewApplication(id, { action, note });
      setMsg('İşlem uygulandı.');
      load();
    } catch (err) { setMsg(err.message); }
  }

  return (
    <section className="bg-surface border border-line">
      <div className="border-b border-line px-5 py-3.5">
        <h2 className="m-0 text-[1rem] font-semibold text-ink">Staj başvuruları</h2>
        {msg && <p className="mt-2 mb-0 text-[0.875rem] text-muted">{msg}</p>}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[0.875rem]">
          <thead><tr className="border-b border-line text-left text-muted"><th className="px-4 py-3">Öğrenci</th><th className="px-4 py-3">Firma</th><th className="px-4 py-3">Durum</th><th className="px-4 py-3">İşlem</th></tr></thead>
          <tbody>
            {items.map((a) => (
              <tr key={a._id} className="border-b border-line last:border-b-0">
                <td className="px-4 py-3">{a.userId?.fullName || '—'}<div className="text-[0.75rem] text-muted">{a.userId?.studentNo}</div></td>
                <td className="px-4 py-3">{a.companyName || '—'}</td>
                <td className="px-4 py-3">{a.status}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="text-blue underline-offset-4 hover:text-navy" onClick={() => act(a._id, 'approve')}>Onayla</button>
                    <button type="button" className="text-blue underline-offset-4 hover:text-navy" onClick={() => act(a._id, 'return')}>İade</button>
                    <button type="button" className="text-crimson underline-offset-4" onClick={() => act(a._id, 'reject')}>Reddet</button>
                  </div>
                </td>
              </tr>
            ))}
            {items.length === 0 && <tr><td className="px-4 py-5 text-muted" colSpan={4}>Başvuru yok.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
