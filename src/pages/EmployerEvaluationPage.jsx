import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  getEmployerEvaluation,
  getEmployerTemplateFile,
  uploadEmployerEvaluation,
} from '../services/documents.service.js';
import { saveBlob } from '../lib/download.js';

export default function EmployerEvaluationPage() {
  const { token } = useParams();
  const [state, setState] = useState({ loading: true, data: null, error: '', ok: '', busy: false });

  function load() {
    setState((s) => ({ ...s, loading: true, error: '' }));
    getEmployerEvaluation(token)
      .then((data) => setState({ loading: false, data, error: '', ok: '', busy: false }))
      .catch((err) => setState({ loading: false, data: null, error: err.message, ok: '', busy: false }));
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [token]);

  async function onDownloadTemplate() {
    try {
      const blob = await getEmployerTemplateFile(token);
      saveBlob(blob, state.data?.template?.originalName || 'isyeri-degerlendirme-formu');
    } catch (err) {
      setState((s) => ({ ...s, error: err.message, ok: '' }));
    }
  }

  async function onUpload(e) {
    e.preventDefault();
    const file = e.currentTarget.elements.signedFile?.files?.[0];
    if (!file) { setState((s) => ({ ...s, error: 'Lütfen imzalı PDF dosyası seçin.', ok: '' })); return; }
    setState((s) => ({ ...s, busy: true, error: '', ok: '' }));
    try {
      const fd = new FormData();
      fd.append('signedFile', file);
      await uploadEmployerEvaluation(token, fd);
      e.currentTarget.reset();
      setState((s) => ({ ...s, busy: false, ok: 'İmzalı değerlendirme formunuz gönderildi. Teşekkür ederiz.' }));
      load();
    } catch (err) {
      setState((s) => ({ ...s, busy: false, error: err.message, ok: '' }));
    }
  }

  if (state.loading) return <main className="mx-auto max-w-[760px] px-4 py-12 text-muted">Yükleniyor…</main>;
  if (state.error && !state.data) {
    return (
      <main className="mx-auto max-w-[760px] px-4 py-12">
        <div className="border border-crimson/30 bg-[#fff7f7] px-4 py-3 text-crimson">{state.error}</div>
      </main>
    );
  }

  const d = state.data;
  const returned = d.status === 'signed_uploaded' || d.status === 'approved';

  return (
    <main className="mx-auto max-w-[760px] px-4 py-10 sm:px-6">
      <div className="bg-surface border border-line">
        <div className="border-b border-line px-6 py-5">
          <p className="mono-data m-0 mb-2 text-muted">ZBEÜ BTMYO Staj Sistemi · İş Yeri Değerlendirme Formu</p>
          <h1 className="m-0 text-[1.375rem] font-semibold tracking-[-0.01em] text-ink">{d.title}</h1>
          <p className="mt-2 mb-0 text-[0.875rem] text-muted">
            {d.studentName} ({d.studentNo}) · {d.companyName}
            {d.startDate && d.endDate ? ` · ${d.startDate} – ${d.endDate}` : ''}
          </p>
        </div>
        <div className="px-6 py-5 space-y-4">
          {state.error && <div className="border border-crimson/30 bg-[#fff7f7] px-3 py-2 text-[0.875rem] text-crimson">{state.error}</div>}
          {state.ok && <div className="border border-turquoise/40 bg-pinned px-3 py-2 text-[0.875rem] text-navy">{state.ok}</div>}

          {d.template ? (
            <div>
              <p className="mt-0 mb-2 text-[0.875rem] text-ink">1) Değerlendirme formunu indirin, doldurun ve ıslak imza/kaşe ile onaylayın.</p>
              <button type="button" className="btn-secondary" onClick={onDownloadTemplate}>Formu indir: {d.template.originalName}</button>
            </div>
          ) : (
            <p className="m-0 text-[0.875rem] text-muted">Değerlendirme formu şablonu admin tarafından henüz yüklenmedi. Lütfen okulla iletişime geçin.</p>
          )}

          {returned ? (
            <div className="border border-turquoise/40 bg-pinned px-4 py-3 text-[0.875rem] text-navy">
              İmzalı değerlendirme formunuz tarafımıza ulaştı: {d.signedOriginalName}
              {d.returnedAt ? ` (${new Date(d.returnedAt).toLocaleString('tr-TR')})` : ''}
              {d.status === 'approved' ? ' · Danışman tarafından onaylandı.' : ' · Danışman incelemesi bekleniyor.'}
            </div>
          ) : (
            d.template && (
              <form className="space-y-3" onSubmit={onUpload}>
                <p className="m-0 text-[0.875rem] text-ink">2) Islak imzalı formun taranmış PDF’ini buradan yükleyin.</p>
                <label className="block text-[0.8125rem]">
                  <span className="mb-1 block text-muted">İmzalı PDF</span>
                  <input name="signedFile" type="file" accept=".pdf,application/pdf" className="field-input" />
                </label>
                <button type="submit" className="btn-primary" disabled={state.busy}>{state.busy ? 'Gönderiliyor…' : 'İmzalı PDF’i gönder'}</button>
              </form>
            )
          )}
        </div>
      </div>
    </main>
  );
}
