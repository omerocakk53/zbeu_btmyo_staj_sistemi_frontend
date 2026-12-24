import { useEffect, useState } from 'react';
import {
  approveDocument,
  getDocumentFlow,
  getSignedDocumentFile,
  listDocumentQueue,
  requestDocumentRevision,
  sendEmployerEvaluation,
  submitFinalDecision,
} from '../../services/documents.service.js';
import { openBlobInNewTab } from '../../lib/download.js';

const statusLabel = {
  pending: 'Bekliyor',
  signed_uploaded: 'Onay bekliyor',
  approved: 'Onaylandı',
  revision_requested: 'Düzeltme istendi',
};

export default function AdvisorDocuments() {
  const [queue, setQueue] = useState([]);
  const [filter, setFilter] = useState('signed_uploaded');
  const [msg, setMsg] = useState({ error: '', ok: '' });
  const [emptyServer, setEmptyServer] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [flow, setFlow] = useState(null);
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState('');

  function loadQueue(status = filter) {
    listDocumentQueue(status ? { status } : {})
      .then((data) => { setQueue(data); setEmptyServer(false); })
      .catch((e) => {
        if (e.status === 404) { setEmptyServer(true); setQueue([]); }
        else setMsg({ error: e.message, ok: '' });
      });
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { loadQueue(filter); }, [filter]);

  async function openApplication(appId) {
    setMsg({ error: '', ok: '' });
    try {
      const data = await getDocumentFlow(appId);
      setSelectedApp(appId);
      setFlow(data);
      setNote('');
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    }
  }

  async function refreshFlow() {
    if (!selectedApp) return;
    try {
      setFlow(await getDocumentFlow(selectedApp));
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    }
  }

  async function onViewSigned(appId, code, name) {
    try {
      const blob = await getSignedDocumentFile(appId, code);
      openBlobInNewTab(blob, name || `${code}.pdf`);
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    }
  }

  async function onApprove(appId, code) {
    if (!window.confirm('Bu belgeyi onaylıyor musunuz?')) return;
    setBusy(code);
    setMsg({ error: '', ok: '' });
    try {
      const result = await approveDocument(appId, code, note);
      setMsg({ error: '', ok: result.warnings?.length ? result.warnings.join(' ') : 'Belge onaylandı.' });
      setNote('');
      loadQueue(filter);
      if (selectedApp === appId) setFlow(result);
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    } finally {
      setBusy('');
    }
  }

  async function onRevision(appId, code) {
    const reason = window.prompt('Düzeltme notu (öğrenciye gösterilecek):', note || '');
    if (reason === null) return;
    setBusy(code);
    setMsg({ error: '', ok: '' });
    try {
      const result = await requestDocumentRevision(appId, code, reason);
      setMsg({ error: '', ok: 'Düzeltme istendi.' });
      setNote('');
      loadQueue(filter);
      if (selectedApp === appId) setFlow(result);
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    } finally {
      setBusy('');
    }
  }

  async function onSendEmployer(appId) {
    setBusy('send-employer');
    setMsg({ error: '', ok: '' });
    try {
      const result = await sendEmployerEvaluation(appId);
      setMsg({ error: '', ok: `Değerlendirme formu ${result.email || 'iş yeri sorumlusuna'} adresine gönderildi.` });
      refreshFlow();
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    } finally {
      setBusy('');
    }
  }

  async function onFinal(appId, decision) {
    if (!window.confirm(decision === 'success' ? 'Staj sonucu BAŞARILI olarak kaydedilsin mi?' : 'Staj sonucu BAŞARISIZ olarak kaydedilsin mi?')) return;
    setBusy('final');
    setMsg({ error: '', ok: '' });
    try {
      const result = await submitFinalDecision(appId, decision, note);
      setMsg({ error: '', ok: 'Nihai karar kaydedildi.' });
      setNote('');
      setFlow(result);
      loadQueue(filter);
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    } finally {
      setBusy('');
    }
  }

  const finalStep = flow?.steps?.find((s) => s.code === 'final_decision');
  const nonFinalBlocking = flow?.steps?.find((s) => s.code !== 'final_decision' && s.required && s.status !== 'approved');

  return (
    <div className="space-y-5">
      <section className="bg-surface border border-line">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <div>
            <h2 className="m-0 text-[1rem] font-semibold text-ink">Belge onay kuyruğu</h2>
            <p className="mt-1 mb-0 text-[0.8125rem] text-muted">Yalnızca bölüm kodunuzla eşleşen öğrencilerin imzalı PDF belgeleri görünür.</p>
          </div>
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
                  <td className="px-4 py-3">{statusLabel[q.status] || q.status}</td>
                  <td className="px-4 py-3">{q.uploadedAt ? new Date(q.uploadedAt).toLocaleDateString('tr-TR') : '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      {q.signedOriginalName && (
                        <button type="button" className="text-blue underline-offset-4 hover:text-navy" onClick={() => onViewSigned(q.applicationId, q.documentCode, q.signedOriginalName)}>PDF görüntüle</button>
                      )}
                      {q.status === 'signed_uploaded' && (
                        <>
                          <button type="button" className="text-blue underline-offset-4 hover:text-navy" disabled={busy === q.documentCode} onClick={() => onApprove(q.applicationId, q.documentCode)}>Onayla</button>
                          <button type="button" className="text-crimson underline-offset-4" disabled={busy === q.documentCode} onClick={() => onRevision(q.applicationId, q.documentCode)}>Düzeltme iste</button>
                        </>
                      )}
                      <button type="button" className="text-muted underline-offset-4 hover:text-navy" onClick={() => openApplication(q.applicationId)}>Akışı aç</button>
                    </div>
                  </td>
                </tr>
              ))}
              {queue.length === 0 && (
                <tr><td className="px-4 py-5 text-muted" colSpan={5}>{emptyServer ? 'Belge kuyruğu henüz kullanılamıyor.' : 'Bu filtrede belge yok.'}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {flow && (
        <section className="bg-surface border border-line">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
            <div>
              <h2 className="m-0 text-[1rem] font-semibold text-ink">Akış: {flow.application?.student?.fullName || 'Öğrenci'}</h2>
              <p className="mt-1 mb-0 text-[0.8125rem] text-muted">
                {flow.application?.student?.studentNo} · {flow.application?.companyName} · Başvuru durumu: {flow.application?.status}
              </p>
            </div>
            <button type="button" className="text-[0.8125rem] text-muted underline-offset-4 hover:text-navy" onClick={() => { setSelectedApp(null); setFlow(null); }}>Kapat</button>
          </div>
          <ol className="m-0 list-none p-0">
            {flow.steps.map((step) => (
              <li key={step.code} className="border-b border-line px-5 py-3.5 last:border-b-0 text-[0.875rem]">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="font-medium text-ink">{step.step}. {step.title}</span>
                    <div className="text-[0.8125rem] text-muted">
                      {step.unlocked ? 'Açık' : 'Kilitli'} · {statusLabel[step.status] || step.status}
                      {step.employerEmailSentAt ? ` · E-posta: ${step.employerEmail} (${new Date(step.employerEmailSentAt).toLocaleDateString('tr-TR')})` : ''}
                    </div>
                    {step.reviewNote && step.status === 'revision_requested' && (
                      <div className="mt-1 text-[0.8125rem] text-crimson">Düzeltme notu: {step.reviewNote}</div>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {step.signedOriginalName && (
                      <button type="button" className="text-blue underline-offset-4 hover:text-navy" onClick={() => onViewSigned(selectedApp, step.code, step.signedOriginalName)}>PDF görüntüle</button>
                    )}
                    {step.status === 'signed_uploaded' && step.code !== 'final_decision' && step.approver === 'advisor' && (
                      <>
                        <button type="button" className="text-blue underline-offset-4 hover:text-navy" disabled={busy === step.code} onClick={() => onApprove(selectedApp, step.code)}>Onayla</button>
                        <button type="button" className="text-crimson underline-offset-4" disabled={busy === step.code} onClick={() => onRevision(selectedApp, step.code)}>Düzeltme iste</button>
                      </>
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ol>

          <div className="border-t border-line px-5 py-4 space-y-3">
            {flow.steps.find((s) => s.code === 'staj_defteri')?.status === 'approved'
              && flow.steps.find((s) => s.code === 'isyeri_degerlendirme_formu')?.status !== 'approved' && (
                <button type="button" className="btn-secondary" disabled={busy === 'send-employer'} onClick={() => onSendEmployer(selectedApp)}>
                  {busy === 'send-employer' ? 'Gönderiliyor…' : 'İş yeri değerlendirme formunu (tekrar) gönder'}
                </button>
              )}
            <label className="block text-[0.8125rem] max-w-xl">
              <span className="mb-1 block text-muted">Not (onay / nihai karar için, opsiyonel)</span>
              <input className="field-input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Not yazabilirsiniz" />
            </label>
            {nonFinalBlocking ? (
              <p className="m-0 text-[0.8125rem] text-muted">
                Nihai karar için önce tamamlanması gereken adım: <span className="text-ink">{nonFinalBlocking.title}</span>
              </p>
            ) : finalStep?.status === 'approved' ? (
              <p className="m-0 text-[0.875rem] text-navy">Nihai karar verildi. Sonuç: {flow.application?.status === 'completed_success' ? 'Başarılı' : flow.application?.status === 'completed_fail' ? 'Başarısız' : flow.application?.status}</p>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" className="btn-primary" disabled={busy === 'final'} onClick={() => onFinal(selectedApp, 'success')}>Başarılı olarak sonlandır</button>
                <button type="button" className="btn-secondary" disabled={busy === 'final'} onClick={() => onFinal(selectedApp, 'fail')}>Başarısız olarak sonlandır</button>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
