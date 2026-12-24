import { useEffect, useState } from 'react';
import {
  confirmDocumentForm,
  downloadFilledPdf,
  downloadTemplateFile,
  getDocumentFillData,
  saveDocumentFillData,
  saveSgkEntry,
} from '../services/documents.service.js';
import { saveBlob } from '../lib/download.js';

export default function StepDigitalForm({ applicationId, step, onNotify, onReload }) {
  const [data, setData] = useState(null);
  const [fields, setFields] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');

  useEffect(() => {
    let alive = true;
    getDocumentFillData(applicationId, step.code)
      .then((res) => {
        if (!alive) return;
        setData(res);
        setFields(res.fields || []);
      })
      .catch((err) => { if (alive) setError(err.message); });
    return () => { alive = false; };
  }, [applicationId, step.code]);

  async function onSave(e) {
    e.preventDefault();
    setError('');
    setBusy('save');
    try {
      const payload = Object.fromEntries(fields.map((f) => [f.key, f.value || '']));
      const res = step.filler === 'sgk'
        ? await saveSgkEntry(applicationId, payload)
        : await saveDocumentFillData(applicationId, step.code, payload);
      setData(res);
      setFields(res.fields || []);
      onNotify?.({ ok: 'Bilgiler kaydedildi. Kontrol edip ekrandan onaylayın.', error: '' });
      onReload?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy('');
    }
  }

  async function onConfirm() {
    setError('');
    setBusy('confirm');
    try {
      const res = await confirmDocumentForm(applicationId, step.code);
      setData(res);
      onNotify?.({ ok: 'Girdiğiniz bilgileri onayladınız. Artık resmi belgeyi oluşturup ıslak imzaya gönderebilirsiniz.', error: '' });
      onReload?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy('');
    }
  }

  async function onDownloadFilled() {
    setError('');
    setBusy('pdf');
    try {
      const blob = await downloadFilledPdf(applicationId, step.code);
      saveBlob(blob, `doldurulmus-${step.code}.pdf`);
      onNotify?.({ ok: 'Dijital doldurulmuş PDF indirildi. Çıktısını alıp ıslak imzalattıktan sonra tarayıp yükleyin.', error: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy('');
    }
  }

  async function onDownloadTemplate() {
    try {
      const blob = await downloadTemplateFile(step.templateId);
      saveBlob(blob, step.templateOriginalName || 'sablon');
    } catch (err) {
      setError(err.message);
    }
  }

  if (!data) return error ? <p className="mt-3 text-[0.8125rem] text-crimson">{error}</p> : null;

  const confirmed = Boolean(data.confirmed);
  const resolved = step.status === 'approved';

  return (
    <div className="mt-4 border-t border-line pt-4">
      <p className="m-0 mb-3 text-[0.8125rem] text-muted">
        Bu bilgiler öğrenci kaydınız ile başvuru bilgilerinizden otomatik alınır. Eksik ya da farklı alanları düzenleyip kaydettikten sonra doğruluğunu ekrandan onaylayın.
      </p>
      {error && <div role="alert" className="mb-3 border border-crimson/30 bg-[#fff7f7] px-3 py-2 text-[0.875rem] text-crimson">{error}</div>}

      {confirmed ? (
        <div role="status" className="mb-3 border border-turquoise/40 bg-pinned px-3 py-2 text-[0.875rem] text-navy">
          Girilen bilgiler onaylandı{data.formConfirmedAt ? ` (${new Date(data.formConfirmedAt).toLocaleString('tr-TR')})` : ''}. Bir alanı değiştirip kaydederseniz onay otomatik olarak kaldırılır.
        </div>
      ) : (
        <div className="mb-3 border border-line bg-pinned px-3 py-2 text-[0.875rem] text-muted">
          Bilgileri kontrol edip aşağıdaki “Bilgileri onaylıyorum” düğmesine basınız.
        </div>
      )}

      {!resolved && (
        <form className="grid gap-3 sm:grid-cols-2" onSubmit={onSave}>
          {fields.map((f) => {
            const id = `${step.code}-${f.key}`;
            return (
              <label key={f.key} htmlFor={id} className="block text-[0.8125rem]">
                <span className="mb-1 block text-muted">{f.label}</span>
                <input
                  id={id}
                  className="field-input"
                  value={f.value || ''}
                  maxLength={f.max}
                  disabled={busy === 'save'}
                  onChange={(e) => {
                    const v = e.target.value;
                    setFields((prev) => prev.map((x) => (x.key === f.key ? { ...x, value: v } : x)));
                  }}
                />
              </label>
            );
          })}
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <button type="submit" className="btn-secondary" disabled={busy === 'save'}>
              {busy === 'save' ? 'Kaydediliyor…' : 'Bilgileri kaydet'}
            </button>
            {!confirmed && (
              <button type="button" className="btn-primary" disabled={busy === 'confirm'} onClick={onConfirm}>
                {busy === 'confirm' ? 'Onaylanıyor…' : 'Bilgileri onaylıyorum'}
              </button>
            )}
          </div>
        </form>
      )}

      {resolved && (
        <dl className="grid gap-x-5 gap-y-2 text-[0.8125rem] sm:grid-cols-2">
          {fields.map((f) => (
            <div key={f.key}>
              <dt className="text-muted">{f.label}</dt>
              <dd className="m-0 text-ink">{f.value || '—'}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-3">
        {step.fillable && confirmed && (
          <button type="button" className="btn-primary" disabled={busy === 'pdf'} onClick={onDownloadFilled}>
            {busy === 'pdf' ? 'Hazırlanıyor…' : 'Dijital doldurulmuş PDF’i indir'}
          </button>
        )}
        {step.fillable && !confirmed && (
          <span className="text-[0.8125rem] text-muted">Dijital PDF indirmek için önce bilgileri onaylayın.</span>
        )}
        {!step.fillable && step.templateId && (
          <button type="button" className="btn-secondary" onClick={onDownloadTemplate}>
            Şablonu indir: {step.templateOriginalName || 'belge'}
          </button>
        )}
      </div>
    </div>
  );
}
