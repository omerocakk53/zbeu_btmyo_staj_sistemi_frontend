import { useEffect, useState } from 'react';
import { getPendingDiaries, getDiaryByApplication } from '../../services/diaries.service.js';

export default function AdvisorDiaries() {
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(() => { getPendingDiaries().then(setItems).catch(() => {}); }, []);

  async function open(id) {
    const data = await getDiaryByApplication(id).catch(() => null);
    setSelected(data);
  }

  return (
    <div className="space-y-6">
      <section className="bg-surface border border-line">
        <div className="border-b border-line px-5 py-3.5"><h2 className="m-0 text-[1rem] font-semibold text-ink">Teslim edilen defterler</h2></div>
        <ul className="m-0 list-none p-0">
          {items.map((a) => (
            <li key={a._id} className="flex items-center justify-between gap-3 border-b border-line px-5 py-3 last:border-b-0 text-[0.875rem]">
              <span><span className="font-medium text-ink">{a.userId?.fullName || 'Öğrenci'}</span> <span className="text-muted">— {a.companyName || ''}</span></span>
              <button type="button" className="text-blue underline-offset-4 hover:text-navy" onClick={() => open(a._id)}>Görüntüle</button>
            </li>
          ))}
          {items.length === 0 && <li className="px-5 py-5 text-muted">Bekleyen defter yok.</li>}
        </ul>
      </section>

      {selected && (
        <section className="bg-surface border border-line">
          <div className="border-b border-line px-5 py-3.5">
            <h3 className="m-0 text-[1rem] font-semibold text-ink">Defter detayı</h3>
            <p className="mt-1 mb-0 text-[0.8125rem] text-muted">{selected.application?.userId?.fullName} — {selected.application?.companyName}</p>
          </div>
          <div className="max-h-[420px] overflow-auto">
            <table className="w-full border-collapse text-[0.8125rem]">
              <thead><tr className="border-b border-line text-left text-muted"><th className="px-4 py-2">Gün</th><th className="px-4 py-2">Tarih</th><th className="px-4 py-2">Yapılan iş</th><th className="px-4 py-2">Öğrenilenler</th></tr></thead>
              <tbody>
                {(selected.logs || []).map((l) => (
                  <tr key={l._id} className="border-b border-line align-top last:border-b-0">
                    <td className="px-4 py-2 mono-data">{l.dayNumber}</td>
                    <td className="px-4 py-2 mono-data">{l.logDate || '—'}</td>
                    <td className="px-4 py-2">{l.workSummary || '—'}</td>
                    <td className="px-4 py-2">{l.learnings || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
