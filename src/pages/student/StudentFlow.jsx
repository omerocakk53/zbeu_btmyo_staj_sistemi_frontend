import { useEffect, useState } from 'react';
import { getMyApplication, createApplication } from '../../services/applications.service.js';
import { getActivePeriod } from '../../services/admin.service.js';
import { getMyDiary, updateDiaryLog } from '../../services/diaries.service.js';
import {
  getDocumentFlow,
  getSignedDocumentFile,
  sendEmployerEvaluation,
  uploadSignedDocument,
} from '../../services/documents.service.js';
import { openBlobInNewTab } from '../../lib/download.js';
import StepDigitalForm from '../../components/StepDigitalForm.jsx';

const statusMeta = {
  pending: { label: 'Bekliyor', cls: 'text-muted' },
  signed_uploaded: { label: 'Onay bekliyor', cls: 'text-turquoise' },
  approved: { label: 'Onaylandı', cls: 'text-navy' },
  revision_requested: { label: 'Düzeltme istendi', cls: 'text-crimson' },
};

const fillerLabel = { student: 'Öğrenci', employer: 'İş yeri yetkilisi', advisor: 'Danışman', sgk: 'Üniversite SGK Sorumlusu' };
const approverLabel = { advisor: 'Sorumlu danışman', sgk: 'Üniversite SGK Sorumlusu' };

export default function StudentFlow() {
  const [period, setPeriod] = useState(null);
  const [app, setApp] = useState(null);
  const [flow, setFlow] = useState(null);
  const [logs, setLogs] = useState([]);
  const [showLogs, setShowLogs] = useState(false);
  const [msg, setMsg] = useState({ error: '', ok: '' });
  const [busy, setBusy] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadFlow(applicationId) {
    if (!applicationId) { setFlow(null); return; }
    const data = await getDocumentFlow(applicationId);
    setFlow(data);
  }

  async function load() {
    setLoading(true);
    setMsg({ error: '', ok: '' });
    try {
      const [p, a] = await Promise.all([getActivePeriod().catch(() => null), getMyApplication().catch(() => null)]);
      setPeriod(p);
      setApp(a);
      if (a?._id) {
        await Promise.all([
          loadFlow(a._id),
          getMyDiary().then((d) => setLogs(d.logs || [])).catch(() => setLogs([])),
        ]);
      } else {
        setFlow(null);
        setLogs([]);
      }
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    } finally {
      setLoading(false);
    }
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, []);

  async function onApplicationSubmit(e) {
    e.preventDefault();
    setBusy('application');
    setMsg({ error: '', ok: '' });
    try {
      const fd = new FormData(e.currentTarget);
      if (period?._id) fd.set('periodId', period._id);
      const saved = await createApplication(fd);
      setApp(saved);
      await Promise.all([
        loadFlow(saved._id),
        getMyDiary().then((d) => setLogs(d.logs || [])).catch(() => setLogs([])),
      ]);
      setMsg({ error: '', ok: 'Başvurunuz kaydedildi. Aşağıdaki belge adımlarını sırayla tamamlayabilirsiniz.' });
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    } finally {
      setBusy('');
    }
  }

  async function onUpload(step, file) {
    if (!file) return;
    setBusy(step.code);
    setMsg({ error: '', ok: '' });
    try {
      const fd = new FormData();
      fd.append('signedFile', file);
      const next = await uploadSignedDocument(app._id, step.code, fd);
      setFlow(next);
      setMsg({ error: '', ok: `"${step.title}" imzalı PDF yüklendi. Onaya gönderildi.` });
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    } finally {
      setBusy('');
    }
  }

  async function onViewSigned(step) {
    try {
      const blob = await getSignedDocumentFile(app._id, step.code);
      openBlobInNewTab(blob, step.signedOriginalName || `${step.code}.pdf`);
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    }
  }

  async function onSendEmployer() {
    setBusy('send');
    setMsg({ error: '', ok: '' });
    try {
      const res = await sendEmployerEvaluation(app._id);
      await loadFlow(app._id);
      setMsg({ error: '', ok: `İş yeri değerlendirme formu ${res.email} adresine gönderildi. Formu işyeri yetkilisi doldurup imzalayacak; denetleyen sorumlu danışman hocanız olacaktır.` });
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    } finally {
      setBusy('');
    }
  }

  async function onSaveLog(idx) {
    const log = logs[idx];
    setBusy(`log-${log.dayNumber}`);
    setMsg({ error: '', ok: '' });
    try {
      await updateDiaryLog(log._id, {
        workSummary: log.workSummary,
        learnings: log.learnings,
        department: log.department,
        logDate: log.logDate,
      });
      setMsg({ error: '', ok: `Gün ${log.dayNumber} defter kaydı kaydedildi.` });
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    } finally {
      setBusy('');
    }
  }

  function notify(next) { setMsg(next); }

  if (loading) return <div className="text-muted">Yükleniyor…</div>;

  const steps = flow?.steps || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="m-0 text-[1.125rem] font-semibold text-ink">Başvuru ve Belgeler</h2>
        <p className="mt-1 mb-0 text-[0.8125rem] text-muted">
          Staj başvurunuzu oluşturun ve aşağıdaki adımları sırayla tamamlayın. Her adımda bilgiler kaydınızdan otomatik gelir; kontrol edip ekrandan onayladıktan sonra resmi belgenin ıslak imzalı taranmış PDF’ini yükleyin.
        </p>
      </div>

      {msg.error && <div role="alert" className="border border-crimson/30 bg-[#fff7f7] px-3 py-2 text-[0.875rem] text-crimson">{msg.error}</div>}
      {msg.ok && <div role="status" className="border border-turquoise/40 bg-pinned px-3 py-2 text-[0.875rem] text-navy">{msg.ok}</div>}

      <section className="bg-surface border border-line">
        <div className="border-b border-line px-5 py-3.5">
          <h3 className="m-0 text-[1rem] font-semibold text-ink">Staj başvurusu</h3>
          <p className="mt-1 mb-0 text-[0.8125rem] text-muted">Aktif dönem: {period?.title || 'Bulunamadı'}</p>
        </div>
        <form className="grid gap-4 px-5 py-5 sm:grid-cols-2" onSubmit={onApplicationSubmit}>
          {[
            ['companyName', 'Firma adı', app?.companyName],
            ['companySector', 'Sektör', app?.companySector],
            ['companyCity', 'İl', app?.companyCity],
            ['companyDistrict', 'İlçe', app?.companyDistrict],
            ['companyPhone', 'Firma telefon', app?.companyPhone],
            ['companyEmail', 'Firma e-posta', app?.companyEmail],
            ['startDate', 'Başlangıç tarihi (YYYY-AA-GG)', app?.startDate],
            ['endDate', 'Bitiş tarihi (YYYY-AA-GG)', app?.endDate],
            ['daysPerWeek', 'Haftalık gün (5/6)', app?.daysPerWeek || 5],
            ['internshipDepartment', 'Staj yapılacak birim', app?.internshipDepartment],
            ['supervisorName', 'İşyeri sorumlusu', app?.supervisorName],
            ['supervisorEmail', 'Sorumlu e-posta', app?.supervisorEmail],
          ].map(([name, label, value]) => (
            <label key={name} className="block text-[0.875rem]">
              <span className="mb-1.5 block font-medium text-ink">{label}</span>
              <input name={name} defaultValue={value || ''} className="field-input" />
            </label>
          ))}
          <label className="block text-[0.875rem] sm:col-span-2">
            <span className="mb-1.5 block font-medium text-ink">Firma adresi</span>
            <input name="companyAddress" defaultValue={app?.companyAddress || ''} className="field-input" />
          </label>
          <label className="block text-[0.875rem]">
            <span className="mb-1.5 block font-medium text-ink">Staj sözleşmesi (PDF/Resim)</span>
            <input name="contractFile" type="file" className="block w-full text-[0.875rem]" />
          </label>
          <label className="block text-[0.875rem]">
            <span className="mb-1.5 block font-medium text-ink">SPAS belgesi (PDF/Resim)</span>
            <input name="spasFile" type="file" className="block w-full text-[0.875rem]" />
          </label>
          {app && (
            <p className="m-0 text-[0.875rem] text-muted sm:col-span-2">
              Son durum: <strong className="text-ink">{app.status}</strong>
              {app.advisorNote ? ` — Danışman notu: ${app.advisorNote}` : ''}
            </p>
          )}
          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary" disabled={busy === 'application' || !period}>
              {busy === 'application' ? 'Kaydediliyor…' : 'Başvuruyu kaydet / güncelle'}
            </button>
          </div>
        </form>
      </section>

      {!app && (
        <div className="border border-line bg-pinned px-4 py-3 text-[0.875rem] text-navy">
          Belge adımları, başvurunuz kaydedildikten sonra burada açılacaktır.
        </div>
      )}

      {app && steps.length > 0 && (
        <ol className="m-0 list-none space-y-4 p-0">
          {steps.map((step) => {
            const meta = statusMeta[step.status] || statusMeta.pending;
            const isSgk = step.code === 'sgk_giris_belgesi';
            const isEmployer = step.code === 'isyeri_degerlendirme_formu';
            const isDiary = step.code === 'staj_defteri';
            const isFinal = step.code === 'final_decision';
            const studentStep = step.filler === 'student';

            return (
              <li key={step.code} className={`bg-surface border ${step.unlocked ? 'border-line' : 'border-line/60 opacity-75'} px-4 py-4`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="mono-data m-0 mb-1 text-muted">Adım {step.step}{isSgk ? ' · SGK sorumlusu' : ''}</p>
                    <h3 className="m-0 text-[1rem] font-semibold text-ink">{step.title}</h3>
                    <p className="mt-1 mb-0 text-[0.8125rem] text-muted">{step.description}</p>
                  </div>
                  <span className={`text-[0.8125rem] font-medium ${meta.cls}`}>{meta.label}</span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[0.8125rem] text-muted">
                  <span>Dolduran: <span className="text-ink">{fillerLabel[step.filler] || step.filler}</span></span>
                  <span>Onaylayan: <span className="text-ink">{approverLabel[step.approver] || step.approver}</span></span>
                  {step.required && <span>Zorunlu</span>}
                </div>

                {!step.unlocked && !isSgk && (
                  <p className="mt-2 mb-0 text-[0.8125rem] text-muted">Bu adım, önceki zorunlu adım onaylandıktan sonra açılır.</p>
                )}

                {step.reviewNote && step.status === 'revision_requested' && (
                  <div role="alert" className="mt-3 border border-crimson/30 bg-[#fff7f7] px-3 py-2 text-[0.875rem] text-crimson">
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

                {isSgk && (
                  <div className="mt-3 border-t border-line pt-3 text-[0.875rem] text-muted">
                    <p className="m-0">
                      Bu adımı Üniversite SGK Sorumlusu yürütür. SGK giriş numarası, giriş tarihi, sigorta türü ve resmi belge SGK sorumlusu tarafından girilir; staj defteri bu adımı beklemez.
                    </p>
                    {flow.application?.sgkEntryNo && (
                      <p className="mt-2 mb-0 text-ink">
                        SGK giriş no: <strong>{flow.application.sgkEntryNo}</strong>
                        {flow.application.sgkEntryDate ? ` · Tarih: ${flow.application.sgkEntryDate}` : ''}
                        {flow.application.insuranceType ? ` · Sigorta: ${flow.application.insuranceType}` : ''}
                      </p>
                    )}
                  </div>
                )}

                {step.unlocked && studentStep && (
                  <StepDigitalForm
                    applicationId={app._id}
                    step={step}
                    onNotify={notify}
                    onReload={() => loadFlow(app._id)}
                  />
                )}

                {isDiary && step.unlocked && (
                  <div className="mt-4 border-t border-line pt-4">
                    <button type="button" className="btn-secondary" onClick={() => setShowLogs((v) => !v)}>
                      {showLogs ? 'Günlük kayıtları gizle' : `30 günlük staj kayıtları (${logs.length} kayıt)`}
                    </button>
                    {showLogs && (
                      <div className="mt-3 space-y-3">
                        <p className="m-0 text-[0.8125rem] text-muted">
                          Günlük çalışmalarınızı burada dijital taslak olarak kaydedin. Resmi defterin onayı için yukarıdaki bilgileri onaylayıp ıslak imzalı taranmış PDF’i yükleyin.
                        </p>
                        {logs.map((log, idx) => (
                          <div key={log._id} className="border border-line px-4 py-3">
                            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                              <div className="font-medium text-ink">Gün {log.dayNumber}</div>
                              <button
                                type="button"
                                className="text-[0.875rem] font-medium text-blue underline-offset-4 hover:text-navy"
                                disabled={busy === `log-${log.dayNumber}`}
                                onClick={() => onSaveLog(idx)}
                              >
                                {busy === `log-${log.dayNumber}` ? 'Kaydediliyor…' : 'Kaydet'}
                              </button>
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2">
                              <label className="block text-[0.8125rem]">
                                <span className="mb-1 block text-muted">Tarih</span>
                                <input className="field-input" type="date" value={log.logDate || ''} onChange={(e) => {
                                  const v = e.target.value;
                                  setLogs((prev) => prev.map((x, i) => (i === idx ? { ...x, logDate: v } : x)));
                                }} />
                              </label>
                              <label className="block text-[0.8125rem]">
                                <span className="mb-1 block text-muted">Birim</span>
                                <input className="field-input" value={log.department || ''} onChange={(e) => {
                                  const v = e.target.value;
                                  setLogs((prev) => prev.map((x, i) => (i === idx ? { ...x, department: v } : x)));
                                }} />
                              </label>
                              <label className="block text-[0.8125rem]">
                                <span className="mb-1 block text-muted">Yapılan iş</span>
                                <textarea className="field-input min-h-[72px]" value={log.workSummary || ''} onChange={(e) => {
                                  const v = e.target.value;
                                  setLogs((prev) => prev.map((x, i) => (i === idx ? { ...x, workSummary: v } : x)));
                                }} />
                              </label>
                              <label className="block text-[0.8125rem]">
                                <span className="mb-1 block text-muted">Öğrenilenler</span>
                                <textarea className="field-input min-h-[72px]" value={log.learnings || ''} onChange={(e) => {
                                  const v = e.target.value;
                                  setLogs((prev) => prev.map((x, i) => (i === idx ? { ...x, learnings: v } : x)));
                                }} />
                              </label>
                            </div>
                          </div>
                        ))}
                        {logs.length === 0 && <p className="m-0 text-[0.8125rem] text-muted">Henüz günlük kayıt oluşturulmadı.</p>}
                      </div>
                    )}
                  </div>
                )}

                {step.unlocked && studentStep && step.status !== 'approved' && (
                  <form
                    className="mt-4 flex flex-wrap items-end gap-3 border-t border-line pt-4"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const file = e.currentTarget.elements.signedFile?.files?.[0];
                      if (!file) { setMsg({ error: 'Lütfen imzalı PDF dosyası seçin.', ok: '' }); return; }
                      onUpload(step, file);
                      e.currentTarget.reset();
                    }}
                  >
                    <label className="block text-[0.8125rem]">
                      <span className="mb-1 block text-muted">Islak imzalı taranmış PDF</span>
                      <input name="signedFile" type="file" accept=".pdf,application/pdf" className="field-input" />
                    </label>
                    <button type="submit" className="btn-primary" disabled={busy === step.code}>
                      {busy === step.code ? 'Yükleniyor…' : 'İmzalı PDF’i yükle'}
                    </button>
                  </form>
                )}

                {isEmployer && step.unlocked && (
                  <div className="mt-4 border-t border-line pt-4">
                    <p className="m-0 mb-3 text-[0.8125rem] text-muted">
                      {step.employerEmailSentAt
                        ? `Form ${step.employerEmail || flow.application?.supervisorEmail || 'işyeri yetkilisine'} adresine gönderildi (${new Date(step.employerEmailSentAt).toLocaleDateString('tr-TR')}). İşyeri yetkilisi imzalı PDF’i geri yüklediğinde sorumlu danışman hocanız denetleyip onaylar.`
                        : `Staj defteriniz onaylandı. Formu işyeri yetkilisinin e-postasına (${flow.application?.supervisorEmail || 'tanımlı değil'}) göndermek için aşağıdaki düğmeye basın. Denetleyen sorumlu danışman hocanızdır.`}
                    </p>
                    {step.status !== 'approved' && (
                      <button type="button" className="btn-primary" disabled={busy === 'send'} onClick={onSendEmployer}>
                        {busy === 'send' ? 'Gönderiliyor…' : step.employerEmailSentAt ? 'Tekrar gönder' : 'Gönder'}
                      </button>
                    )}
                  </div>
                )}

                {isFinal && (
                  <p className="mt-3 mb-0 text-[0.8125rem] text-muted">
                    {step.status === 'approved'
                      ? 'Nihai karar verildi. Sonuç öğrenci dosyanıza işlendi.'
                      : 'Tüm belgeler ve iş yeri değerlendirmesi tamamlandıktan sonra danışman nihai Başarılı/Başarısız kararını verir.'}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
