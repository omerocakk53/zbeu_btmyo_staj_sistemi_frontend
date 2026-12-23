import { useEffect, useState } from 'react';
import { getMyApplication } from '../../services/applications.service.js';
import {
  downloadTemplateFile,
  getDocumentFlow,
  getSignedDocumentFile,
  uploadSignedDocument,
} from '../../services/documents.service.js';
import { saveBlob, openBlobInNewTab } from '../../lib/download.js';

const statusMeta = {
  pending: { label: 'Bekliyor', cls: 'text-muted' },
  signed_uploaded: { label: 'Onay bekliyor', cls: 'text-turquoise' },
  approved: { label: 'Onaylandı', cls: 'text-navy' },
  revision_requested: { label: 'Düzeltme istendi', cls: 'text-crimson' },
};

const fillerLabel = { student: 'Öğrenci', employer: 'İş yeri sorumlusu', advisor: 'Danışman', sgk: 'SGK sorumlusu' };
const approverLabel = { advisor: 'Danışman', sgk: 'Üniversite SGK Sorumlusu' };

export default function StudentDocuments() {
  const [state, setState] = useState({ loading: true, appId: null, flow: null, error: '', ok: '', busy: '' });

  async function load() {
    setState((s) => ({ ...s, loading: true, error: '' }));
    try {
      const app = await getMyApplication();
      if (!app?._id) {
        setState({ loading: false, appId: null, flow: null, error: 'Önce staj başvurusu oluşturmalısınız.', ok: '', busy: '' });
        return;
      }
      const flow = await getDocumentFlow(app._id);
      setState({ loading: false, appId: app._id, flow, error: '', ok: '', busy: '' });
    } catch (err) {
      setState({ loading: false, appId: null, flow: null, error: err.message, ok: '', busy: '' });
    }
  }

  useEffect(() => { load(); }, []);

  async function onDownloadTemplate(tplId, name) {
    try {
      const blob = await downloadTemplateFile(tplId);
      saveBlob(blob, name || 'sablon');
    } catch (err) {
      setState((s) => ({ ...s, error: err.message, ok: '' }));
    }
  }

  async function onViewSigned(step) {
    try {
      const blob = await getSignedDocumentFile(state.appId, step.code);
      openBlobInNewTab(blob, step.signedOriginalName || `${step.code}.pdf`);
    } catch (err) {
      setState((s) => ({ ...s, error: err.message, ok: '' }));
    }
  }

  async function onUpload(step, file) {
    if (!file) return;
    setState((s) => ({ ...s, busy: step.code, error: '', ok: '' }));
    try {
      const fd = new FormData();
      fd.append('signedFile', file);
      const flow = await uploadSignedDocument(state.appId, step.code, fd);
      setState((s) => ({ ...s, flow, busy: '', ok: `"${step.title}" imzalı PDF yüklendi. Danışman/SGK onayına gönderildi.` }));
    } catch (err) {
      setState((s) => ({ ...s, busy: '', error: err.message, ok: '' }));
    }
  }

  if (state.loading) return <div className="text-muted">Yükleniyor…</div>;
  if (state.error && !state.flow) return <div className="border border-crimson/30 bg-[#fff7f7] px-4 py-3 text-crimson">{state.error}</div>;

  const steps = state.flow?.steps || [];

  return (
    <div className="space-y-5">
      <div>
        <h2 className="m-0 text-[1.125rem] font-semibold text-ink">Staj Belgelerim</h2>
        <p className="mt-1 mb-0 text-[0.8125rem] text-muted">
          Belgeler sırayla tamamlanır. Her adımda şablonu indirin/dijital doldurun, çıktısını alıp ıslak imzalattıktan sonra taranmış imzalı PDF’i yükleyin.
        </p>
      </div>

      {state.error && <div className="border border-crimson/30 bg-[#fff7f7] px-3 py-2 text-[0.875rem] text-crimson">{state.error}</div>}
      {state.ok && <div className="border border-turquoise/40 bg-pinned px-3 py-2 text-[0.875rem] text-navy">{state.ok}</div>}

      <ol className="m-0 list-none space-y-3 p-0">
        {steps.map((step) => {
          const meta = statusMeta[step.status] || statusMeta.pending;
          const isStudentFiller = step.filler === 'student';
          const canUpload = step.unlocked && isStudentFiller && step.status !== 'approved';
          const isEmployerStep = step.code === 'isyeri_degerlendirme_formu';
          const isFinal = step.code === 'final_decision';
          return (
            <li key={step.code} className={`bg-surface border ${step.unlocked ? 'border-line' : 'border-line/60 opacity-70'} px-4 py-4`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="mono-data m-0 mb-1 text-muted">Adım {step.step}</p>
                  <h3 className="m-0 text-[1rem] font-semibold text-ink">{step.title}</h3>
                  <p className="mt-1 mb-0 text-[0.8125rem] text-muted">{step.description}</p>
                </div>
                <span className={`text-[0.8125rem] font-medium ${meta.cls}`}>{meta.label}</span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.8125rem] text-muted">
                <span>Dolduran: <span className="text-ink">{fillerLabel[step.filler] || step.filler}</span></span>
                <span>Onaylayan: <span className="text-ink">{step.approver === 'advisor' && step.code === 'final_decision' ? 'Danışman (Nihai Karar)' : approverLabel[step.approver] || step.approver}</span></span>
                {step.required && <span>Zorunlu</span>}
              </div>

              {!step.unlocked && (
                <p className="mt-2 mb-0 text-[0.8125rem] text-muted">Bu adım, önceki adım onaylandıktan sonra açılır.</p>
              )}

              {step.reviewNote && step.status === 'revision_requested' && (
                <div className="mt-3 border border-crimson/30 bg-[#fff7f7] px-3 py-2 text-[0.875rem] text-crimson">
                  Düzeltme notu: {step.reviewNote}
                </div>
              )}

              {step.signedOriginalName && (
                <div className="mt-3 flex flex-wrap items-center gap-3 text-[0.875rem]">
                  <span className="text-muted">Yüklenen imzalı PDF:</span>
                  <button type="button" className="font-medium text-blue underline-offset-4 hover:text-navy" onClick={() => onViewSigned(step)}>
                    {step.signedOriginalName}
                  </button>
                  {step.approvedAt && <span className="text-navy">Onaylandı</span>}
                </div>
              )}

              {step.unlocked && step.templateId && !isFinal && (
                <div className="mt-3">
                  <button type="button" className="btn-secondary" onClick={() => onDownloadTemplate(step.templateId, step.templateOriginalName)}>
                    Şablonu indir: {step.templateOriginalName || 'belge'}
                  </button>
                  {!isStudentFiller && (
                    <span className="ml-3 text-[0.8125rem] text-muted">Bu şablonu {fillerLabel[step.filler] || step.filler} doldurur/imzalar.</span>
                  )}
                </div>
              )}

              {step.unlocked && !step.templateId && !isFinal && isStudentFiller && (
                <p className="mt-2 mb-0 text-[0.8125rem] text-muted">Admin bu adım için henüz şablon yüklemedi. Şablon yüklendiğinde burada görünecek.</p>
              )}

              {canUpload && (
                <form
                  className="mt-3 flex flex-wrap items-center gap-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const file = e.currentTarget.elements.signedFile?.files?.[0];
                    if (!file) { setState((s) => ({ ...s, error: 'Lütfen imzalı PDF dosyası seçin.', ok: '' })); return; }
                    onUpload(step, file);
                    e.currentTarget.reset();
                  }}
                >
                  <label className="block text-[0.8125rem]">
                    <span className="mb-1 block text-muted">Islak imzalı taranmış PDF</span>
                    <input name="signedFile" type="file" accept=".pdf,application/pdf" className="field-input" />
                  </label>
                  <button type="submit" className="btn-primary" disabled={state.busy === step.code}>
                    {state.busy === step.code ? 'Yükleniyor…' : 'İmzalı PDF’i yükle'}
                  </button>
                </form>
              )}

              {isEmployerStep && step.unlocked && (
                <p className="mt-2 mb-0 text-[0.8125rem] text-muted">
                  {step.employerEmailSentAt
                    ? `İş yeri değerlendirme formu ${step.employerEmail || 'iş yeri sorumlusuna'} adresine gönderildi (${new Date(step.employerEmailSentAt).toLocaleDateString('tr-TR')}). İş yeri sorumlusu imzalı PDF’i gönderince bu adım otomatik dolar.`
                    : 'Staj defteriniz onaylandığında değerlendirme formu iş yeri sorumlusunun e-postasına otomatik gönderilecektir.'}
                </p>
              )}

              {isFinal && (
                <p className="mt-2 mb-0 text-[0.8125rem] text-muted">
                  {step.status === 'approved'
                    ? 'Nihai karar verildi. Sonuç öğrenci dosyanıza işlendi.'
                    : 'Tüm belgeler ve iş yeri değerlendirmesi tamamlandıktan sonra danışman nihai Başarılı/Başarısız kararını verir.'}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
