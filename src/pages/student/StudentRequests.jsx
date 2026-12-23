import { useEffect, useState } from 'react';
import { getMyRequests, createRequest, getMyUnemploymentFund, submitUnemploymentFund } from '../../services/requests.service.js';

export default function StudentRequests() {
  const [requests, setRequests] = useState([]);
  const [fund, setFund] = useState(null);
  const [msg, setMsg] = useState({ error: '', ok: '' });

  function load() {
    getMyRequests().then(setRequests).catch(() => {});
    getMyUnemploymentFund().then(setFund).catch(() => {});
  }
  useEffect(() => { load(); }, []);

  async function submitRequest(e) {
    e.preventDefault();
    setMsg({ error: '', ok: '' });
    try {
      await createRequest(new FormData(e.currentTarget));
      e.currentTarget.reset();
      setMsg({ error: '', ok: 'Talep gönderildi.' });
      load();
    } catch (err) { setMsg({ error: err.message, ok: '' }); }
  }

  async function submitFund(e) {
    e.preventDefault();
    setMsg({ error: '', ok: '' });
    try {
      await submitUnemploymentFund(new FormData(e.currentTarget));
      setMsg({ error: '', ok: 'İşsizlik fonu formu gönderildi.' });
      load();
    } catch (err) { setMsg({ error: err.message, ok: '' }); }
  }

  return (
    <div className="space-y-6">
      {msg.error && <div className="border border-crimson/30 bg-[#fff7f7] px-3 py-2 text-[0.875rem] text-crimson">{msg.error}</div>}
      {msg.ok && <div className="border border-turquoise/40 bg-pinned px-3 py-2 text-[0.875rem] text-navy">{msg.ok}</div>}

      <section className="bg-surface border border-line">
        <div className="border-b border-line px-5 py-3.5"><h2 className="m-0 text-[1rem] font-semibold text-ink">Yeni talep</h2></div>
        <form className="grid gap-4 px-5 py-5 sm:grid-cols-2" onSubmit={submitRequest}>
          <label className="block text-[0.875rem]">
            <span className="mb-1.5 block font-medium">Talep türü</span>
            <select name="requestType" className="field-input">
              <option value="extension">Süre uzatma</option>
              <option value="date_change">Tarih değişikliği</option>
              <option value="cancellation">İptal</option>
              <option value="other">Diğer</option>
            </select>
          </label>
          <label className="block text-[0.875rem]">
            <span className="mb-1.5 block font-medium">Başlık</span>
            <input name="title" className="field-input" required />
          </label>
          <label className="block text-[0.875rem] sm:col-span-2">
            <span className="mb-1.5 block font-medium">Açıklama</span>
            <textarea name="reason" className="field-input min-h-[72px]" />
          </label>
          <div className="sm:col-span-2"><button className="btn-primary" type="submit">Talep gönder</button></div>
        </form>
      </section>

      <section className="bg-surface border border-line">
        <div className="border-b border-line px-5 py-3.5"><h2 className="m-0 text-[1rem] font-semibold text-ink">İşsizlik fonu / maaş dekontu</h2></div>
        <form className="grid gap-4 px-5 py-5 sm:grid-cols-2" onSubmit={submitFund}>
          <label className="block text-[0.875rem]"><span className="mb-1.5 block font-medium">Banka</span><input name="bankName" className="field-input" defaultValue={fund?.existingRequest?.bankName || ''} /></label>
          <label className="block text-[0.875rem]"><span className="mb-1.5 block font-medium">IBAN</span><input name="iban" className="field-input" defaultValue={fund?.existingRequest?.iban || ''} /></label>
          <label className="block text-[0.875rem]"><span className="mb-1.5 block font-medium">Ödenen maaş</span><input name="salaryPaid" type="number" className="field-input" defaultValue={fund?.existingRequest?.salaryPaid || ''} /></label>
          <label className="block text-[0.875rem]"><span className="mb-1.5 block font-medium">Dekont dosyası</span><input name="salarySlipFile" type="file" className="block w-full text-[0.875rem]" /></label>
          <div className="sm:col-span-2"><button className="btn-primary" type="submit">Formu gönder</button></div>
        </form>
      </section>

      <section className="bg-surface border border-line">
        <div className="border-b border-line px-5 py-3.5"><h2 className="m-0 text-[1rem] font-semibold text-ink">Taleplerim</h2></div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[0.875rem]">
            <thead><tr className="border-b border-line text-left text-muted"><th className="px-5 py-3 font-medium">Tür</th><th className="px-5 py-3 font-medium">Başlık</th><th className="px-5 py-3 font-medium">Durum</th></tr></thead>
            <tbody>
              {requests.map((r) => (
                <tr key={r._id} className="border-b border-line last:border-b-0"><td className="px-5 py-3">{r.requestType}</td><td className="px-5 py-3">{r.title}</td><td className="px-5 py-3">{r.status}</td></tr>
              ))}
              {requests.length === 0 && <tr><td className="px-5 py-4 text-muted" colSpan={3}>Talep yok.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
