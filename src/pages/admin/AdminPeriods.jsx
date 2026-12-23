import { useEffect, useState } from 'react';
import { listPeriods, createPeriod, activatePeriod } from '../../services/admin.service.js';

export default function AdminPeriods() {
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState('');
  function load() { listPeriods().then(setItems).catch((e) => setMsg(e.message)); }
  useEffect(() => { load(); }, []);

  async function onCreate(e) {
    e.preventDefault();
    setMsg('');
    const fd = new FormData(e.currentTarget);
    const payload = Object.fromEntries(fd.entries());
    try { await createPeriod(payload); e.currentTarget.reset(); setMsg('Dönem oluşturuldu.'); load(); } catch (err) { setMsg(err.message); }
  }

  async function activate(id) { try { await activatePeriod(id); load(); } catch (err) { setMsg(err.message); } }

  return (
    <div className="space-y-6">
      <section className="bg-surface border border-line">
        <div className="border-b border-line px-5 py-3.5"><h2 className="m-0 text-[1rem] font-semibold text-ink">Yeni dönem</h2></div>
        <form className="grid gap-3 px-5 py-5 sm:grid-cols-3" onSubmit={onCreate}>
          {['title','academicYear','startDate','endDate','deadline'].map((name) => (
            <label key={name} className="block text-[0.8125rem]"><span className="mb-1 block text-muted">{name}</span><input name={name} className="field-input" required={name==='title'} /></label>
          ))}
          <div className="flex items-end"><button className="btn-primary" type="submit">Oluştur</button></div>
        </form>
        {msg && <p className="px-5 pb-4 m-0 text-[0.875rem] text-muted">{msg}</p>}
      </section>
      <section className="bg-surface border border-line">
        <div className="border-b border-line px-5 py-3.5"><h2 className="m-0 text-[1rem] font-semibold text-ink">Dönemler</h2></div>
        <ul className="m-0 list-none p-0">
          {items.map((p) => (
            <li key={p._id} className="flex items-center justify-between gap-3 border-b border-line px-5 py-3 last:border-b-0 text-[0.875rem]">
              <span><span className="font-medium text-ink">{p.title}</span> <span className="text-muted">({p.academicYear}) {p.isActive ? '· Aktif' : ''}</span></span>
              {!p.isActive && <button type="button" className="text-blue underline-offset-4" onClick={() => activate(p._id)}>Aktif et</button>}
            </li>
          ))}
          {items.length === 0 && <li className="px-5 py-4 text-muted">Dönem yok.</li>}
        </ul>
      </section>
    </div>
  );
}
