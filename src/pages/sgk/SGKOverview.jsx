import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  approveDocument,
  getDocumentFlow,
  getSignedDocumentFile,
  listDocumentQueue,
  requestDocumentRevision,
  uploadSignedDocument,
} from '../../services/documents.service.js';
import { openBlobInNewTab } from '../../lib/download.js';
import StepDigitalForm from '../../components/StepDigitalForm.jsx';

const statusLabel = {
  pending: 'Bekliyor',
  signed_uploaded: 'Onay bekliyor',
  approved: 'Onaylandı',
  revision_requested: 'Düzeltme istendi',
};

export default function SGKOverview() {
  const { user } = useAuth();
  const [queue, setQueue] = useState([]);
  const [filter, setFilter] = useState('');
  const [msg, setMsg] = useState({ error: '', ok: '' });
  const [busy, setBusy] = useState('');
  const [loadError, setLoadError] = useState('');
  const [selected, setSelected] = useState(null);
  const [sgkStep, setSgkStep] = useState(null);

  function load(status = filter) {
    listDocumentQueue(status ? { status } : {})
      .then((data) => { setQueue(data); setLoadError(''); })
      .catch((e) => setLoadError(e.message));
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(filter); }, [filter]);

  async function loadSgkStep(q) {
    try {
      const flow = await getDocumentFlow(q.applicationId);
      setSgkStep(flow.steps.find((s) => s.code === 'sgk_giris_belgesi') || null);
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    }
  }

  async function onSelect(q) {
    setSelected(q);
    setSgkStep(null);
    setMsg({ error: '', ok: '' });
    await loadSgkStep(q);
  }

  async function onView(q) {
    try {
      const blob = await getSignedDocumentFile(q.applicationId, q.documentCode);
      openBlobInNewTab(blob, q.signedOriginalName || `${q.documentCode}.pdf`);
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    }
  }

  async function onUpload(file) {
    if (!file || !selected) return;
    setBusy('upload');
    setMsg({ error: '', ok: '' });
    try {
      const fd = new FormData();
      fd.append('signedFile', file);
      const flow = await uploadSignedDocument(selected.applicationId, 'sgk_giris_belgesi', fd);
      setSgkStep(flow.steps.find((s) => s.code === 'sgk_giris_belgesi') || null);
      setMsg({ error: '', ok: 'SGK imzalı belgesi yüklendi. Şimdi onaylayabilirsiniz.' });
      load(filter);
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    } finally {
      setBusy('');
    }
  }

  async function onApprove(q) {
    setBusy('approve');
    setMsg({ error: '', ok: '' });
    try {
      await approveDocument(q.applicationId, q.documentCode, '');
      await loadSgkStep(q);
      load(filter);
      setMsg({ error: '', ok: 'SGK girişi onaylandı ve başvuru SGK onaylı duruma geçti. Öğrenciye bildirim gönderildi.' });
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
      await loadSgkStep(q);
      load(filter);
      setMsg({ error: '', ok: 'Düzeltme istendi.' });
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
          SGK işe giriş numarası, giriş tarihi ve sigorta türünü siz girersiniz; bilgileri ekrandan onayladıktan sonra resmi belgenin ıslak imzalı taranmış PDF’ini yükleyip onaylarsınız. Bu adım öğrencinin staj defteri doldurmasını engellemez.
        </p>
      </div>

      <section className="bg-surface border border-line">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 className="m-0 text-[1rem] font-semibold text-ink">SGK giriş kuyruğu</h2>
          <label className="text-[0.8125rem] text-muted">
            Durum
            <select className="field-input ml-2 !w-auto py-1.5" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">Tümü</option>
              <option value="pending">Bekliyor</option>
              <option value="signed_uploaded">Onay bekleyenler</option>
              <option value="revision_requested">Düzeltme istenenler</option>
              <option value="approved">Onaylananlar</option>
            </select>
          </label>
        </div>
        {msg.error && <div role="alert" className="mx-5 mt-4 border border-crimson/30 bg-[#fff7f7] px-3 py-2 text-[0.875rem] text-crimson">{msg.error}</div>}
        {msg.ok && <div role="status" className="mx-5 mt-4 border border-turquoise/40 bg-pinned px-3 py-2 text-[0.875rem] text-navy">{msg.ok}</div>}
        {loadError && <div className="mx-5 mt-4 text-[0.875rem] text-muted">{loadError}</div>}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[0.875rem]">
            <thead>
              <tr className="border-b border-line text-left text-muted">
                <th className="px-4 py-3">Öğrenci</th>
                <th className="px-4 py-3">Durum</th>
                <th className="px-4 py-3">SGK giriş no / tarih</th>
                <th className="px-4 py-3">İşlem</th>
              </tr>
            </thead>
            <tbody>
              {queue.map((q) => (
                <tr key={`${q.applicationId}-${q.documentCode}`} className={`border-b border-line last:border-b-0 ${selected?.applicationId === q.applicationId ? 'bg-pinned' : ''}`}>
                  <td className="px-4 py-3">
                    {q.student?.fullName || '—'}
                    <div className="text-[0.75rem] text-muted">{q.student?.studentNo} · {q.student?.programCode || '-'}</div>
                  </td>
                  <td className="px-4 py-3">{statusLabel[q.status] || q.status}</td>
                  <td className="px-4 py-3 text-[0.8125rem] text-muted">{q.signedOriginalName || '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-3">
                      <button type="button" className="text-blue underline-offset-4 hover:text-navy" onClick={() => onSelect(q)}>İşle</button>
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
              {queue.length === 0 && <tr><td className="px-4 py-5 text-muted" colSpan={4}>Bu filtrede kayıt yok.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      {selected && (
        <section className="bg-surface border border-line px-5 py-5">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
            <div>
              <p className="mono-data m-0 mb-1 text-muted">SGK işe giriş işlemi</p>
              <h3 className="m-0 text-[1rem] font-semibold text-ink">{selected.student?.fullName} ({selected.student?.studentNo})</h3>
              <p className="mt-1 mb-0 text-[0.8125rem] text-muted">{selected.companyName} · {selected.title}</p>
            </div>
            <span className="text-[0.8125rem] text-muted">{statusLabel[selected.status] || selected.status}</span>
          </div>

          {!sgkStep ? <p className="mt-4 text-muted">SGK bilgileri yükleniyor…</p> : (
            <>
              <StepDigitalForm
                applicationId={selected.applicationId}
                step={sgkStep}
                onNotify={setMsg}
                onReload={() => loadSgkStep(selected)}
              />

              {sgkStep.status !== 'approved' && (
                <form
                  className="mt-4 flex flex-wrap items-end gap-3 border-t border-line pt-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const file = e.currentTarget.elements.signedFile?.files?.[0];
                    if (!file) { setMsg({ error: 'Lütfen imzalı PDF dosyası seçin.', ok: '' }); return; }
                    onUpload(file);
                    e.currentTarget.reset();
                  }}
                >
                  <label className="block text-[0.8125rem]">
                    <span className="mb-1 block text-muted">SGK giriş / sigorta belgesi (ıslak imzalı taranmış PDF)</span>
                    <input name="signedFile" type="file" accept=".pdf,application/pdf" className="field-input" />
                  </label>
                  <button type="submit" className="btn-primary" disabled={busy === 'upload'}>
                    {busy === 'upload' ? 'Yükleniyor…' : 'İmzalı PDF’i yükle'}
                  </button>
                </form>
              )}

              {sgkStep.signedOriginalName && (
                <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-line pt-4 text-[0.875rem]">
                  <button type="button" className="text-blue underline-offset-4 hover:text-navy" onClick={() => onView(selected)}>
                    {sgkStep.signedOriginalName}
                  </button>
                  {sgkStep.status === 'signed_uploaded' && (
                    <>
                      <button type="button" className="btn-primary" disabled={busy === 'approve'} onClick={() => onApprove(selected)}>Onayla</button>
                      <button type="button" className="text-crimson underline-offset-4" disabled={busy === 'revision'} onClick={() => onRevision(selected)}>Düzeltme iste</button>
                    </>
                  )}
                </div>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}
