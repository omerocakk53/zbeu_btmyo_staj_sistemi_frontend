import { useEffect, useState } from 'react';
import { listSgkApplications, processSgk } from '../../services/admin.service.js';

export default function AdminSgk() {
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState('');
  function load() { listSgkApplications().then(setItems).catch((e) => setMsg(e.message)); }
  useEffect(() => { load(); }, []);

  async function submit(e, id) {
    e.preventDefault();
    setMsg('');
    try {
      const fd = new FormData(e.currentTarget);
      await processSgk(id, fd);
      setMsg('SGK işlemi kaydedildi.');
      load();
    } catch (err) { setMsg(err.message); }
  }

  return (
    <div className="space-y-4">
      <h2 className="m-0 text-[1.125rem] font-semibold text-ink">SGK işlemleri</h2>
      {msg && <div className="border border-line bg-surface px-4 py-2 text-[0.875rem] text-muted">{msg}</div>}
      {items.map((a) => (
        <section key={a._id} className="bg-surface border border-line px-5 py-4">
          <div className="mb-3 text-[0.875rem]"><span className="font-medium text-ink">{a.userId?.fullName || 'Öğrenci'}</span> <span className="text-muted">— {a.companyName} — SGK: {a.sgkStatus || '—'}</span></div>
          <form className="grid gap-3 sm:grid-cols-4 items-end" onSubmit={(e) => submit(e, a._id)}>
            <label className="block text-[0.8125rem]"><span className="mb-1 block text-muted">SGK no</span><input name="sgkEntryNo" defaultValue={a.sgkEntryNo || ''} className="field-input" /></label>
            <label className="block text-[0.8125rem]"><span className="mb-1 block text-muted">Giriş tarihi</span><input name="sgkEntryDate" defaultValue={a.sgkEntryDate || ''} className="field-input" placeholder="2026-07-06" /></label>
            <label className="block text-[0.8125rem]"><span className="mb-1 block text-muted">Belge</span><input name="sgkDocumentFile" type="file" className="block w-full text-[0.8125rem]" /></label>
            <button type="submit" className="btn-primary">Kaydet / Tamamla</button>
          </form>
        </section>
      ))}
      {items.length === 0 && <div className="bg-surface border border-line px-5 py-5 text-muted">SGK bekleyen kayıt yok.</div>}
    </div>
  );
}
