import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  approveDocument,
  getSignedDocumentFile,
  listDocumentQueue,
  requestDocumentRevision,
} from '../../services/documents.service.js';
import { openBlobInNewTab } from '../../lib/download.js';

export default function SGKOverview() {
  const { user } = useAuth();
  const [queue, setQueue] = useState([]);
  const [filter, setFilter] = useState('signed_uploaded');
  const [msg, setMsg] = useState({ error: '', ok: '' });
  const [busy, setBusy] = useState('');
  const [loadError, setLoadError] = useState('');

  function load(status = filter) {
    listDocumentQueue(status ? { status } : {})
      .then((data) => { setQueue(data); setLoadError(''); })
      .catch((e) => setLoadError(e.message));
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(filter); }, [filter]);

  async function onView(q) {
    try {
      const blob = await getSignedDocumentFile(q.applicationId, q.documentCode);
      openBlobInNewTab(blob, q.signedOriginalName || `${q.documentCode}.pdf`);
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    }
  }

  async function onApprove(q) {
    if (!window.confirm('SGK giriş belgesini onaylıyor musunuz?')) return;
    setBusy('approve');
    setMsg({ error: '', ok: '' });
    try {
      await approveDocument(q.applicationId, q.documentCode, '');
      setMsg({ error: '', ok: 'Belge onaylandı ve başvuru SGK onaylı duruma geçti.' });
      load(filter);
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    } finally {
      setBusy('');
    }
  }

  async function onRevision(q) {
    const reason = window.prompt('Düzeltme notu:', '');
    if (reason === null) return;
    setBusy('revision');
    setMsg({ error: '', ok: '' });
    try {
      await requestDocumentRevision(q.applicationId, q.documentCode, reason);
      setMsg({ error: '', ok: 'Düzeltme istendi.' });
      load(filter);
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    } finally {
      setBusy('');
    }
  }

  return (
    <div className="space-y-5">
      <div className="bg-surface border border-line px-6 py-5">
        <p className="mono-data m-0 mb-2 text-muted">Üniversite SGK Sorumlusu</p>
        <h2 className="m-0 text-[1.25rem] font-semibold text-ink">Hoş geldiniz, {user?.fullName}</h2>
        <p className="mt-3 mb-0 text-muted">
          Öğrencilerin yüklediği SGK işe giriş / sigorta belgelerini inceleyip onaylayın. Onaylanan belgeler öğrencinin belge akışında SGK adımını tamamlar. SGK giriş numarası ve tarihi gibi ek alanlar sonraki adımda eklenecektir.
        </p>
      </div>

      <section className="bg-surface border border-line">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 className="m-0 text-[1rem] font-semibold text-ink">SGK belge onay kuyruğu</h2>
          <label className="text-[0.8125rem] text-muted">
            Durum
            <select className="field-input ml-2 !w-auto py-1.5" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="signed_uploaded">Onay bekleyenler</option>
              <option value="revision_requested">Düzeltme istenenler</option>
              <option value="approved">Onaylananlar</option>
              <option value="">Tümü</option>
            </select>
          </label>
        </div>
        {msg.error && <div className="mx-5 mt-4 border border-crimson/30 bg-[#fff7f7] px-3 py-2 text-[0.875rem] text-crimson">{msg.error}</div>}
        {msg.ok && <div className="mx-5 mt-4 border border-turquoise/40 bg-pinned px-3 py-2 text-[0.875rem] text-navy">{msg.ok}</div>}
        {loadError && <div className="mx-5 mt-4 text-[0.875rem] text-muted">{loadError}</div>}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[0.875rem]">
            <thead>
              <tr className="border-b border-line text-left text-muted">
                <th className="px-4 py-3">Öğrenci</th>
                <th className="px-4 py-3">Belge</th>
                <th className="px-4 py-3">Durum</th>
                <th className="px-4 py-3">Yüklenme</th>
                <th className="px-4 py-3">İşlem</th>
              </tr>
            </thead>
            <tbody>
              {queue.map((q) => (
                <tr key={`${q.applicationId}-${q.documentCode}`} className="border-b border-line last:border-b-0">
                  <td className="px-4 py-3">
                    {q.student?.fullName || '—'}
                    <div className="text-[0.75rem] text-muted">{q.student?.studentNo} · {q.student?.programCode || '-'}</div>
                  </td>
                  <td className="px-4 py-3">
                    {q.title}
                    <div className="text-[0.75rem] text-muted">{q.companyName}</div>
                  </td>
                  <td className="px-4 py-3">{q.status === 'signed_uploaded' ? 'Onay bekliyor' : q.status === 'approved' ? 'Onaylandı' : q.status === 'revision_requested' ? 'Düzeltme istendi' : 'Bekliyor'}</td>
                  <td className="px-4 py-3">{q.uploadedAt ? new Date(q.uploadedAt).toLocaleDateString('tr-TR') : '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-3">
                      {q.signedOriginalName && (
                        <button type="button" className="text-blue underline-offset-4 hover:text-navy" onClick={() => onView(q)}>PDF görüntüle</button>
                      )}
                      {q.status === 'signed_uploaded' && (
                        <>
                          <button type="button" className="text-blue underline-offset-4 hover:text-navy" disabled={busy === 'approve'} onClick={() => onApprove(q)}>Onayla</button>
                          <button type="button" className="text-crimson underline-offset-4" disabled={busy === 'revision'} onClick={() => onRevision(q)}>Düzeltme iste</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {queue.length === 0 && <tr><td className="px-4 py-5 text-muted" colSpan={5}>Bu filtrede belge yok.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
