import { useEffect, useState } from 'react';
import { bulkImportStudents, createUser, deleteUser, downloadStudentTemplate, listUsers } from '../../services/admin.service.js';

const roleLabels = {
  student: 'Öğrenci',
  advisor: 'Danışman',
  universitesgksorumlusu: 'Üniversite SGK Sorumlusu',
  admin: 'Yönetici',
};

const creatableRoles = [
  { value: 'student', label: 'Öğrenci' },
  { value: 'advisor', label: 'Danışman' },
  { value: 'universitesgksorumlusu', label: 'Üniversite SGK Sorumlusu' },
];

const programCodes = [
  { value: '', label: 'Seçiniz (öğrenci/danışman için zorunlu)' },
  { value: 'BVA', label: 'BVA — Büyük Veri Analistliği' },
  { value: 'AYG', label: 'AYG — Arka Yüz Yazılım Geliştirme' },
  { value: 'OGP', label: 'OGP — Oyun Geliştirme ve Programlama' },
];

const programNameByCode = {
  BVA: 'Büyük Veri Analistliği',
  AYG: 'Arka Yüz Yazılım Geliştirme',
  OGP: 'Oyun Geliştirme ve Programlama',
};

export default function AdminUsers() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('');
  const [msg, setMsg] = useState({ error: '', ok: '' });
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);
  const [selectedProgramCode, setSelectedProgramCode] = useState('');
  const [programName, setProgramName] = useState('');

  function load(role = filter) {
    listUsers(role ? { role } : {})
      .then(setItems)
      .catch((e) => setMsg({ error: e.message, ok: '' }));
  }

  useEffect(() => {
    listUsers(filter ? { role: filter } : {})
      .then(setItems)
      .catch((e) => setMsg({ error: e.message, ok: '' }));
  }, [filter]);

  async function onCreate(e) {
    e.preventDefault();
    setMsg({ error: '', ok: '' });
    setLoading(true);
    const fd = new FormData(e.currentTarget);
    const payload = Object.fromEntries(fd.entries());
    Object.keys(payload).forEach((k) => { if (payload[k] === '') delete payload[k]; });
    try {
      await createUser(payload);
      e.currentTarget.reset();
      setSelectedProgramCode('');
      setProgramName('');
      setMsg({ error: '', ok: 'Kullanıcı oluşturuldu.' });
      load(filter);
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    } finally {
      setLoading(false);
    }
  }

  async function onDelete(user) {
    if (!window.confirm(`${user.fullName} (${roleLabels[user.role] || user.role}) silinsin mi?`)) return;
    setMsg({ error: '', ok: '' });
    try {
      await deleteUser(user.id || user._id);
      setMsg({ error: '', ok: 'Kullanıcı silindi.' });
      load(filter);
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    }
  }

  async function onDownloadTemplate() {
    try {
      const blob = await downloadStudentTemplate();
      const url = URL.createObjectURL(blob instanceof Blob ? blob : new Blob([blob]));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ogrenci_toplu_yukleme_sablonu.csv';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    }
  }

  async function onBulkImport(e) {
    e.preventDefault();
    const file = e.currentTarget.elements.file?.files?.[0];
    if (!file) { setMsg({ error: 'Lütfen bir CSV veya Excel dosyası seçin.', ok: '' }); return; }
    setImporting(true);
    setMsg({ error: '', ok: '' });
    setImportResult(null);
    try {
      const result = await bulkImportStudents(file);
      setImportResult(result);
      setMsg({ error: '', ok: `İçe aktarma tamamlandı: ${result.created} oluşturuldu, ${result.skipped} atlandı.` });
      e.currentTarget.reset();
      load(filter);
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    } finally {
      setImporting(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="bg-surface border border-line">
        <div className="border-b border-line px-5 py-3.5">
          <h2 className="m-0 text-[1rem] font-semibold text-ink">Kullanıcı ekle</h2>
          <p className="mt-1 mb-0 text-[0.8125rem] text-muted">Yönetici; danışman, öğrenci ve üniversite SGK sorumlusu hesabı ekleyebilir. Öğrenci ve danışman için bölüm kodu zorunludur.</p>
        </div>
        <form className="grid gap-3 px-5 py-5 sm:grid-cols-2 lg:grid-cols-3" onSubmit={onCreate}>
          <label className="block text-[0.8125rem]">
            <span className="mb-1 block text-muted">Rol</span>
            <select name="role" className="field-input" defaultValue="student">
              {creatableRoles.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </label>
          <label className="block text-[0.8125rem]"><span className="mb-1 block text-muted">Ad soyad</span><input name="fullName" className="field-input" required /></label>
          <label className="block text-[0.8125rem]"><span className="mb-1 block text-muted">E-posta</span><input name="email" type="email" className="field-input" required /></label>
          <label className="block text-[0.8125rem]"><span className="mb-1 block text-muted">Şifre</span><input name="password" type="password" className="field-input" required minLength={6} /></label>
          <label className="block text-[0.8125rem]">
            <span className="mb-1 block text-muted">Bölüm kodu (öğrenci/danışman)</span>
            <select
              name="programCode"
              className="field-input"
              value={selectedProgramCode}
              onChange={(e) => {
                const code = e.target.value;
                setSelectedProgramCode(code);
                setProgramName(programNameByCode[code] || '');
              }}
            >
              {programCodes.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
            </select>
          </label>
          <label className="block text-[0.8125rem]"><span className="mb-1 block text-muted">Öğrenci no (öğrenci)</span><input name="studentNo" className="field-input" /></label>
          <label className="block text-[0.8125rem]"><span className="mb-1 block text-muted">TC no</span><input name="tcNo" className="field-input" /></label>
          <label className="block text-[0.8125rem]"><span className="mb-1 block text-muted">Telefon</span><input name="phone" className="field-input" /></label>
          <label className="block text-[0.8125rem]"><span className="mb-1 block text-muted">Bölüm</span><input name="department" className="field-input" defaultValue="Bilişim Teknolojileri Meslek Yüksekokulu" /></label>
          <label className="block text-[0.8125rem]">
            <span className="mb-1 block text-muted">Program / görev</span>
            <input
              name="program"
              className="field-input"
              value={programName}
              onChange={(e) => setProgramName(e.target.value)}
              placeholder="Bölüm kodu seçilince otomatik dolar"
              readOnly={Boolean(selectedProgramCode)}
            />
          </label>
          <div className="sm:col-span-2 lg:col-span-3 flex items-end gap-3">
            <button className="btn-primary" type="submit" disabled={loading}>{loading ? 'Kaydediliyor…' : 'Kullanıcı oluştur'}</button>
            {msg.error && <span className="text-[0.875rem] text-crimson">{msg.error}</span>}
            {msg.ok && <span className="text-[0.875rem] text-navy">{msg.ok}</span>}
          </div>
        </form>
      </section>

      <section className="bg-surface border border-line">
        <div className="border-b border-line px-5 py-3.5">
          <h2 className="m-0 text-[1rem] font-semibold text-ink">Toplu öğrenci ekle (CSV / Excel)</h2>
          <p className="mt-1 mb-0 text-[0.8125rem] text-muted">
            Şablonu indirin, öğrenci bilgilerini ve <span className="font-medium text-ink">programCode</span> (BVA / AYG / OGP) sütununu doldurun, sonra dosyayı yükleyin. Öğrenciler kendi staj yeri bilgilerini başvuru sırasında girer.
          </p>
        </div>
        <div className="px-5 py-5 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="btn-secondary" onClick={onDownloadTemplate}>Şablonu indir (CSV)</button>
            <span className="text-[0.8125rem] text-muted">Bölüm kodları: BVA (Büyük Veri Analistliği), AYG (Arka Yüz Yazılım Geliştirme), OGP (Oyun Geliştirme ve Programlama)</span>
          </div>
          <form className="flex flex-wrap items-end gap-3" onSubmit={onBulkImport}>
            <label className="block text-[0.8125rem]">
              <span className="mb-1 block text-muted">CSV / Excel dosyası</span>
              <input name="file" type="file" accept=".csv,.xlsx,.xls" className="field-input" />
            </label>
            <button className="btn-primary" type="submit" disabled={importing}>{importing ? 'Yükleniyor…' : 'Toplu içe aktar'}</button>
          </form>
          {importResult && (
            <div className="border border-line bg-ground px-4 py-3 text-[0.875rem]">
              <p className="m-0"><span className="font-medium text-ink">Sonuç:</span> {importResult.created} oluşturuldu, {importResult.skipped} atlandı, toplam {importResult.total} satır.</p>
              {importResult.errors?.length > 0 && (
                <ul className="mt-2 mb-0 pl-5 text-crimson">
                  {importResult.errors.slice(0, 20).map((er, idx) => (
                    <li key={idx}>Satır {er.row}{er.email ? ` (${er.email})` : ''}: {er.message}</li>
                  ))}
                  {importResult.errors.length > 20 && <li>... ve {importResult.errors.length - 20} hata daha</li>}
                </ul>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="bg-surface border border-line">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <h2 className="m-0 text-[1rem] font-semibold text-ink">Kullanıcılar</h2>
          <label className="text-[0.8125rem] text-muted">
            Filtre
            <select className="field-input ml-2 !w-auto py-1.5" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">Tümü</option>
              {Object.entries(roleLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[0.875rem]">
            <thead><tr className="border-b border-line text-left text-muted"><th className="px-4 py-3">Ad soyad</th><th className="px-4 py-3">E-posta</th><th className="px-4 py-3">Rol</th><th className="px-4 py-3">Bölüm kodu</th><th className="px-4 py-3">No/TC</th><th className="px-4 py-3">İşlem</th></tr></thead>
            <tbody>
              {items.map((u) => (
                <tr key={u.id || u._id} className="border-b border-line last:border-b-0">
                  <td className="px-4 py-3 font-medium text-ink">{u.fullName}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">{roleLabels[u.role] || u.role}</td>
                  <td className="px-4 py-3 mono-data">{u.programCode || '—'}</td>
                  <td className="px-4 py-3 mono-data text-muted">{u.studentNo || u.tcNo || '—'}</td>
                  <td className="px-4 py-3">
                    {u.role !== 'admin' ? (
                      <button type="button" className="text-crimson underline-offset-4" onClick={() => onDelete(u)}>Sil</button>
                    ) : <span className="text-muted">—</span>}
                  </td>
                </tr>
              ))}
              {items.length === 0 && <tr><td className="px-4 py-5 text-muted" colSpan={6}>Kullanıcı bulunamadı.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
