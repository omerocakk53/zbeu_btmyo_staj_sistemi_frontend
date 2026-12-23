import { useEffect, useState } from 'react';
import { getMyApplication, createApplication } from '../../services/applications.service.js';
import { getActivePeriod } from '../../services/admin.service.js';

const input = 'field-input';

export default function StudentApplication() {
  const [period, setPeriod] = useState(null);
  const [app, setApp] = useState(null);
  const [msg, setMsg] = useState({ error: '', ok: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getActivePeriod().then(setPeriod).catch(() => {});
    getMyApplication().then(setApp).catch(() => {});
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMsg({ error: '', ok: '' });
    try {
      const fd = new FormData(e.currentTarget);
      if (period?._id) fd.set('periodId', period._id);
      const data = await createApplication(fd);
      setApp(data);
      setMsg({ error: '', ok: 'Başvuru kaydedildi/güncellendi.' });
    } catch (err) {
      setMsg({ error: err.message, ok: '' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="bg-surface border border-line">
        <div className="border-b border-line px-5 py-3.5">
          <h2 className="m-0 text-[1rem] font-semibold text-ink">Staj başvurusu</h2>
          <p className="mt-1 mb-0 text-[0.8125rem] text-muted">Aktif dönem: {period?.title || 'Bulunamadı'}</p>
        </div>
        <form className="grid gap-4 px-5 py-5 sm:grid-cols-2" onSubmit={onSubmit}>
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
              <input name={name} defaultValue={value || ''} className={input} />
            </label>
          ))}
          <label className="block text-[0.875rem] sm:col-span-2">
            <span className="mb-1.5 block font-medium text-ink">Firma adresi</span>
            <input name="companyAddress" defaultValue={app?.companyAddress || ''} className={input} />
          </label>
          <label className="block text-[0.875rem]">
            <span className="mb-1.5 block font-medium text-ink">Staj sözleşmesi (PDF/Resim)</span>
            <input name="contractFile" type="file" className="block w-full text-[0.875rem]" />
          </label>
          <label className="block text-[0.875rem]">
            <span className="mb-1.5 block font-medium text-ink">SPAS belgesi (PDF/Resim)</span>
            <input name="spasFile" type="file" className="block w-full text-[0.875rem]" />
          </label>

          {msg.error && <div role="alert" className="sm:col-span-2 border border-crimson/30 bg-[#fff7f7] px-3 py-2 text-[0.875rem] text-crimson">{msg.error}</div>}
          {msg.ok && <div role="status" className="sm:col-span-2 border border-turquoise/40 bg-pinned px-3 py-2 text-[0.875rem] text-navy">{msg.ok}</div>}

          <div className="sm:col-span-2">
            <button type="submit" className="btn-primary" disabled={loading || !period}>{loading ? 'Kaydediliyor…' : 'Başvuruyu kaydet / güncelle'}</button>
          </div>
        </form>
      </section>

      {app && (
        <section className="bg-surface border border-line px-5 py-4 text-[0.875rem]">
          <p className="m-0"><span className="text-muted">Son durum:</span> <strong className="text-ink">{app.status}</strong> {app.advisorNote ? <span className="text-muted">— Danışman notu: {app.advisorNote}</span> : null}</p>
        </section>
      )}
    </div>
  );
}
