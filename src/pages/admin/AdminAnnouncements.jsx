import { useEffect, useState } from 'react';
import { listAnnouncementsAdmin, createAnnouncement, deleteAnnouncement } from '../../services/admin.service.js';

export default function AdminAnnouncements() {
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState('');
  function load() { listAnnouncementsAdmin().then(setItems).catch((e) => setMsg(e.message)); }
  useEffect(() => { load(); }, []);

  async function onCreate(e) {
    e.preventDefault();
    setMsg('');
    const fd = new FormData(e.currentTarget);
    const payload = Object.fromEntries(fd.entries());
    payload.isPinned = fd.get('isPinned') === 'on';
    try { await createAnnouncement(payload); e.currentTarget.reset(); setMsg('Duyuru oluşturuldu.'); load(); } catch (err) { setMsg(err.message); }
  }

  async function remove(id) { try { await deleteAnnouncement(id); load(); } catch (err) { setMsg(err.message); } }

  return (
    <div className="space-y-6">
      <section className="bg-surface border border-line">
        <div className="border-b border-line px-5 py-3.5"><h2 className="m-0 text-[1rem] font-semibold text-ink">Yeni duyuru</h2></div>
        <form className="grid gap-3 px-5 py-5 sm:grid-cols-2" onSubmit={onCreate}>
          <label className="block text-[0.8125rem] sm:col-span-2"><span className="mb-1 block text-muted">Başlık</span><input name="title" className="field-input" required /></label>
          <label className="block text-[0.8125rem] sm:col-span-2"><span className="mb-1 block text-muted">Özet</span><textarea name="summary" className="field-input min-h-[72px]" required /></label>
          <label className="block text-[0.8125rem]"><span className="mb-1 block text-muted">Kategori</span><select name="category" className="field-input"><option value="duyuru">duyuru</option><option value="haber">haber</option><option value="bilgilendirme">bilgilendirme</option><option value="yonetmelik">yonetmelik</option></select></label>
          <label className="block text-[0.8125rem]"><span className="mb-1 block text-muted">Belge no</span><input name="documentNo" className="field-input" /></label>
          <label className="flex items-center gap-2 text-[0.875rem] text-muted"><input name="isPinned" type="checkbox" /> Sabitle (resmi duyuru)</label>
          <div className="flex items-end"><button className="btn-primary" type="submit">Yayınla</button></div>
        </form>
        {msg && <p className="px-5 pb-4 m-0 text-[0.875rem] text-muted">{msg}</p>}
      </section>
      <section className="bg-surface border border-line">
        <div className="border-b border-line px-5 py-3.5"><h2 className="m-0 text-[1rem] font-semibold text-ink">Yayınlanan duyurular</h2></div>
        <ul className="m-0 list-none p-0">
          {items.map((n) => (
            <li key={n._id} className="flex items-center justify-between gap-3 border-b border-line px-5 py-3 last:border-b-0 text-[0.875rem]">
              <span className="min-w-0"><span className="font-medium text-ink">{n.title}</span> <span className="text-muted">({n.category}) {n.isPinned ? '· sabit' : ''}</span></span>
              <button type="button" className="shrink-0 text-crimson underline-offset-4" onClick={() => remove(n._id)}>Sil</button>
            </li>
          ))}
          {items.length === 0 && <li className="px-5 py-4 text-muted">Duyuru yok.</li>}
        </ul>
      </section>
    </div>
  );
}
