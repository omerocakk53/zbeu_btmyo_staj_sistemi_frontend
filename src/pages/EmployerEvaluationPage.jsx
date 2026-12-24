import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  confirmEmployerForm,
  getEmployerEvaluation,
  getEmployerFillData,
  getEmployerTemplateFile,
  saveEmployerFillData,
  uploadEmployerEvaluation,
} from '../services/documents.service.js';
import { saveBlob } from '../lib/download.js';

export default function EmployerEvaluationPage() {
  const { token } = useParams();
  const [state, setState] = useState({ loading: true, data: null, fill: null, fields: [], error: '', ok: '', busy: '' });

  function load() {
    setState((s) => ({ ...s, loading: true, error: '' }));
    Promise.all([getEmployerEvaluation(token), getEmployerFillData(token).catch(() => null)])
      .then(([data, fill]) => setState({
        loading: false,
        data,
        fill,
        fields: fill?.fields || [],
        error: '',
        ok: '',
        busy: '',
      }))
      .catch((err) => setState({ loading: false, data: null, fill: null, fields: [], error: err.message, ok: '', busy: '' }));
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [token]);

  async function onDownloadTemplate() {
    try {
      const blob = await getEmployerTemplateFile(token);
      saveBlob(blob, state.data?.template?.originalName || 'isyeri-degerlendirme-formu');
    } catch (err) {
      setState((s) => ({ ...s, error: err.message }));
    }
  }

  async function onSaveFields(e) {
    e.preventDefault();
    setState((s) => ({ ...s, busy: 'save', error: '', ok: '' }));
    try {
      const payload = Object.fromEntries(state.fields.map((f) => [f.key, f.value || '']));
      const fill = await saveEmployerFillData(token, payload);
      setState((s) => ({ ...s, busy: '', fill, fields: fill.fields || [], ok: 'Değerlendirme bilgileri kaydedildi. Kontrol edip onaylayın.' }));
    } catch (err) {
      setState((s) => ({ ...s, busy: '', error: err.message }));
    }
  }

  async function onConfirmFields() {
    setState((s) => ({ ...s, busy: 'confirm', error: '', ok: '' }));
    try {
      const fill = await confirmEmployerForm(token);
      setState((s) => ({ ...s, busy: '', fill, ok: 'Girdiğiniz değerlendirme bilgilerini onayladınız. Şimdi ıslak imzalı PDF’i yükleyebilirsiniz.' }));
    } catch (err) {
      setState((s) => ({ ...s, busy: '', error: err.message }));
    }
  }

  async function onUpload(e) {
    e.preventDefault();
    const file = e.currentTarget.elements.signedFile?.files?.[0];
    if (!file) { setState((s) => ({ ...s, error: 'Lütfen imzalı PDF dosyası seçin.', ok: '' })); return; }
    setState((s) => ({ ...s, busy: 'upload', error: '', ok: '' }));
    try {
      const fd = new FormData();
      fd.append('signedFile', file);
      await uploadEmployerEvaluation(token, fd);
      e.currentTarget.reset();
      setState((s) => ({ ...s, busy: false, ok: 'İmzalı değerlendirme formunuz gönderildi. Sorumlu danışman inceleyecektir.' }));
      load();
    } catch (err) {
      setState((s) => ({ ...s, busy: '', error: err.message }));
    }
  }

  if (state.loading) return <main className="mx-auto max-w-[860px] px-4 py-12 text-muted">Yükleniyor…</main>;
  if (state.error && !state.data) {
    return (
      <main className="mx-auto max-w-[860px] px-4 py-12">
        <div role="alert" className="border border-crimson/30 bg-[#fff7f7] px-4 py-3 text-crimson">{state.error}</div>
      </main>
    );
  }

  const d = state.data;
  const fill = state.fill;
  const returned = d.status === 'signed_uploaded' || d.status === 'approved';

  return (
    <main className="mx-auto max-w-[860px] px-4 py-10 sm:px-6">
      <div className="bg-surface border border-line">
        <div className="border-b border-line px-6 py-5">
          <p className="mono-data m-0 mb-2 text-muted">ZBEÜ BTMYO Staj Sistemi · İş Yeri Değerlendirme Formu</p>
          <h1 className="m-0 text-[1.375rem] font-semibold tracking-[-0.01em] text-ink">{d.title}</h1>
          <p className="mt-2 mb-0 text-[0.875rem] text-muted">
            {d.studentName} ({d.studentNo}) · {d.companyName}
            {d.startDate && d.endDate ? ` · ${d.startDate} – ${d.endDate}` : ''}
          </p>
        </div>
        <div className="px-6 py-5 space-y-5">
          {state.error && <div role="alert" className="border border-crimson/30 bg-[#fff7f7] px-3 py-2 text-[0.875rem] text-crimson">{state.error}</div>}
          {state.ok && <div role="status" className="border border-turquoise/40 bg-pinned px-3 py-2 text-[0.875rem] text-navy">{state.ok}</div>}

          {fill && (
            <div className="border-t border-line pt-4">
              <h2 className="m-0 mb-2 text-[0.9375rem] font-semibold text-ink">1) Değerlendirme bilgileri</h2>
              <p className="m-0 mb-3 text-[0.8125rem] text-muted">
                Öğrenci ve staj bilgileri kayıtlardan otomatik alınır. Kriter puanlarını (0-100) ve görüşünüzü girin, kaydedip ekrandan onaylayın.
              </p>

              {fill.confirmed ? (
                <div className="mb-3 border border-turquoise/40 bg-pinned px-3 py-2 text-[0.875rem] text-navy">
                  Değerlendirme bilgilerini onayladınız. Bir alanı değiştirip kaydederseniz onay kaldırılır.
                </div>
              ) : (
                <div className="mb-3 border border-line bg-pinned px-3 py-2 text-[0.875rem] text-muted">
                  Bilgileri kontrol edip “Bilgileri onaylıyorum” düğmesine basınız.
                </div>
              )}

              {returned ? (
                <dl className="grid gap-x-5 gap-y-2 text-[0.8125rem] sm:grid-cols-2">
                  {state.fields.map((f) => (
                    <div key={f.key}>
                      <dt className="text-muted">{f.label}</dt>
                      <dd className="m-0 text-ink">{f.value || '—'}</dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <form className="grid gap-3 sm:grid-cols-2" onSubmit={onSaveFields}>
                  {state.fields.map((f) => {
                    const id = `employer-${f.key}`;
                    return (
                      <label key={f.key} htmlFor={id} className="block text-[0.8125rem]">
                        <span className="mb-1 block text-muted">{f.label}</span>
                        <input
                          id={id}
                          className="field-input"
                          value={f.value || ''}
                          maxLength={f.max}
                          disabled={state.busy === 'save'}
                          onChange={(e) => {
                            const v = e.target.value;
                            setState((s) => ({ ...s, fields: s.fields.map((x) => (x.key === f.key ? { ...x, value: v } : x)) }));
                          }}
                        />
                      </label>
                    );
                  })}
                  <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                    <button type="submit" className="btn-secondary" disabled={state.busy === 'save'}>
                      {state.busy === 'save' ? 'Kaydediliyor…' : 'Bilgileri kaydet'}
                    </button>
                    {!fill.confirmed && (
                      <button type="button" className="btn-primary" disabled={state.busy === 'confirm'} onClick={onConfirmFields}>
                        {state.busy === 'confirm' ? 'Onaylanıyor…' : 'Bilgileri onaylıyorum'}
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          )}

          <div className="border-t border-line pt-4">
            <h2 className="m-0 mb-2 text-[0.9375rem] font-semibold text-ink">2) Islak imzalı formun yüklenmesi</h2>
            {d.template ? (
              <div className="mb-3">
                <p className="mt-0 mb-2 text-[0.875rem] text-ink">Resmi formu indirin, yukarıdaki bilgilerle doldurun ve ıslak imza/kaşe ile onaylayın.</p>
                <button type="button" className="btn-secondary" onClick={onDownloadTemplate}>Formu indir: {d.template.originalName}</button>
              </div>
            ) : (
              <p className="m-0 mb-3 text-[0.875rem] text-muted">Değerlendirme formu şablonu admin tarafından henüz yüklenmedi. Lütfen okulla iletişime geçin.</p>
            )}

            {returned ? (
              <div className="border border-turquoise/40 bg-pinned px-4 py-3 text-[0.875rem] text-navy">
                İmzalı değerlendirme formunuz tarafımıza ulaştı: {d.signedOriginalName}
                {d.returnedAt ? ` (${new Date(d.returnedAt).toLocaleString('tr-TR')})` : ''}
                {d.status === 'approved' ? ' · Sorumlu danışman tarafından onaylandı.' : ' · Sorumlu danışman incelemesi bekleniyor.'}
              </div>
            ) : (
              d.template && (
                <form className="space-y-3" onSubmit={onUpload}>
                  {!fill?.confirmed && (
                    <p className="m-0 text-[0.8125rem] text-muted">Yüklemeden önce yukarıdaki değerlendirme bilgilerini onaylamanız gerekir.</p>
                  )}
                  <label className="block text-[0.8125rem]">
                    <span className="mb-1 block text-muted">İmzalı PDF</span>
                    <input name="signedFile" type="file" accept=".pdf,application/pdf" className="field-input" />
                  </label>
                  <button type="submit" className="btn-primary" disabled={state.busy === 'upload' || !fill?.confirmed}>
                    {state.busy === 'upload' ? 'Gönderiliyor…' : 'İmzalı PDF’i gönder'}
                  </button>
                </form>
              )
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
