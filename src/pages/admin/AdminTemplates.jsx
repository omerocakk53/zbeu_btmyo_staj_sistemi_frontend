import { useEffect, useState } from 'react';
import {
  deleteTemplate,
  downloadTemplateFile,
  listDocumentSteps,
  listTemplates,
  updateTemplate,
  uploadTemplate,
} from '../../services/documents.service.js';
import { saveBlob } from '../../lib/download.js';

export default function AdminTemplates() {
  const [steps, setSteps] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [msg, setMsg] = useState({ error: '', ok: '' });
  const [busy, setBusy] = useState('');
  const [selectedCode, setSelectedCode] = useState('staj_basvuru_formu');

  function load() {
    listDocumentSteps().then(setSteps).catch((e) => setMsg({ error: e.message, ok: '' }));
    listTemplates({ includeInactive: true }).then(setTemplates).catch((e) => setMsg({ error: e.message, ok: '' }));
  }

  useEffect(() => { load(); }, []);

  async function onUpload(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const file = form.elements.file?.files?.[0];
    if (!file) { setMsg({ error: 'Lütfen bir şablon dosyası seçin.', ok: '' }); return; }
    setBusy('upload');
    setMsg({ error: '', ok: '' });
    try {
      const fd = new FormData();
      fd.append('code', selectedCode);
      fd.append('file', file);
      const title = form.elements.title?.value?.trim();
      if (title) fd.append('title', title);
      await uploadTemplate(fd);
      form.reset();
      setMsg({ error: '', ok: 'Şablon yüklendi. Öğrenciler bu adımda güncel şablonu görecek.' });
      load();
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    } finally {
      setBusy('');
    }
  }

  async function onToggle(tpl) {
    try {
      await updateTemplate(tpl._id, { isActive: !tpl.isActive });
      load();
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    }
  }

  async function onDelete(tpl) {
    if (!window.confirm(`"${tpl.originalName || tpl.title}" şablonu pasife alınsın mı?`)) return;
    try {
      await deleteTemplate(tpl._id);
      setMsg({ error: '', ok: 'Şablon pasife alındı.' });
      load();
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    }
  }

  async function onDownload(tpl) {
    try {
      const blob = await downloadTemplateFile(tpl._id);
      saveBlob(blob, tpl.originalName || 'sablon');
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    }
  }

  return (
    <div className="space-y-6">
      <section className="bg-surface border border-line">
        <div className="border-b border-line px-5 py-3.5">
          <h2 className="m-0 text-[1rem] font-semibold text-ink">Belge şablonu yükle</h2>
          <p className="mt-1 mb-0 text-[0.8125rem] text-muted">
            Öğrencilerin doldurması gereken resmi dosyaları adıma göre yükleyin. Aynı adıma yeni dosya yüklediğinizde sürüm otomatik artar.
          </p>
        </div>
        <form className="grid gap-3 px-5 py-5 sm:grid-cols-2" onSubmit={onUpload}>
          <label className="block text-[0.8125rem]">
            <span className="mb-1 block text-muted">Adım / belge</span>
            <select className="field-input" value={selectedCode} onChange={(e) => setSelectedCode(e.target.value)}>
              {steps.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.step}. {s.title} {s.hasTemplate ? '(şablon var)' : '(şablon yok)'}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-[0.8125rem]">
            <span className="mb-1 block text-muted">Şablon dosyası (PDF, DOC, DOCX, XLS, XLSX)</span>
            <input name="file" type="file" className="field-input" accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg" />
          </label>
          <label className="block text-[0.8125rem]">
            <span className="mb-1 block text-muted">Görünen ad (opsiyonel)</span>
            <input name="title" className="field-input" placeholder="Boş bırakılırsa adım adı kullanılır" />
          </label>
          <div className="flex items-end">
            <button className="btn-primary" type="submit" disabled={busy === 'upload'}>{busy === 'upload' ? 'Yükleniyor…' : 'Şablonu yükle'}</button>
          </div>
        </form>
        {msg.error && <div className="mx-5 mb-4 border border-crimson/30 bg-[#fff7f7] px-3 py-2 text-[0.875rem] text-crimson">{msg.error}</div>}
        {msg.ok && <div className="mx-5 mb-4 border border-turquoise/40 bg-pinned px-3 py-2 text-[0.875rem] text-navy">{msg.ok}</div>}
      </section>

      <section className="bg-surface border border-line">
        <div className="border-b border-line px-5 py-3.5">
          <h2 className="m-0 text-[1rem] font-semibold text-ink">Belge adımları ve şablon durumu</h2>
        </div>
        <ol className="m-0 list-none p-0">
          {steps.map((s) => (
            <li key={s.code} className="border-b border-line px-5 py-3.5 last:border-b-0 text-[0.875rem]">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="font-medium text-ink">{s.step}. {s.title}</span>
                  <div className="text-[0.8125rem] text-muted">
                    Dolduran: {s.filler} · Onaylayan: {s.approver} · {s.hasTemplate ? `Şablon: ${s.template.originalName} (v${s.template.version})` : 'Şablon yüklenmedi'}
                  </div>
                </div>
                <span className={s.hasTemplate ? 'text-navy' : 'text-muted'}>{s.hasTemplate ? 'Hazır' : 'Eksik'}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-surface border border-line">
        <div className="border-b border-line px-5 py-3.5">
          <h2 className="m-0 text-[1rem] font-semibold text-ink">Yüklü şablonlar</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[0.875rem]">
            <thead>
              <tr className="border-b border-line text-left text-muted">
                <th className="px-4 py-3">Adım</th>
                <th className="px-4 py-3">Başlık</th>
                <th className="px-4 py-3">Dosya</th>
                <th className="px-4 py-3">Sürüm</th>
                <th className="px-4 py-3">Durum</th>
                <th className="px-4 py-3">İşlem</th>
              </tr>
            </thead>
            <tbody>
              {templates.map((t) => (
                <tr key={t._id} className="border-b border-line last:border-b-0">
                  <td className="px-4 py-3">{t.step}</td>
                  <td className="px-4 py-3">{t.title}</td>
                  <td className="px-4 py-3">
                    <button type="button" className="text-blue underline-offset-4 hover:text-navy" onClick={() => onDownload(t)}>{t.originalName}</button>
                  </td>
                  <td className="px-4 py-3">v{t.version}</td>
                  <td className="px-4 py-3">{t.isActive ? 'Aktif' : 'Pasif'}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-3">
                      <button type="button" className="text-blue underline-offset-4 hover:text-navy" onClick={() => onToggle(t)}>{t.isActive ? 'Pasife al' : 'Aktif et'}</button>
                      {t.isActive && <button type="button" className="text-crimson underline-offset-4" onClick={() => onDelete(t)}>Kaldır</button>}
                    </div>
                  </td>
                </tr>
              ))}
              {templates.length === 0 && <tr><td className="px-4 py-5 text-muted" colSpan={6}>Henüz şablon yüklenmedi.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
