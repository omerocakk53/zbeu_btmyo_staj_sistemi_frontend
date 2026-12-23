import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getDashboardStats } from '../../services/applications.service.js';

const labels = { total: 'Toplam', pending: 'Bekleyen', ongoing: 'Devam Eden', completed: 'Tamamlanan', rejected: 'Reddedilen' };

export default function AdvisorOverview() {
  const [stats, setStats] = useState(null);
  useEffect(() => { getDashboardStats().then(setStats).catch(() => {}); }, []);

  const chartData = stats ? Object.entries(labels).map(([key, name]) => ({ name, value: stats[key] || 0 })) : [];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Object.entries(labels).map(([key, label]) => (
          <div key={key} className="bg-surface border border-line px-4 py-4">
            <div className="text-[0.8125rem] text-muted">{label}</div>
            <div className="mt-2 text-[1.5rem] font-semibold text-ink">{stats ? (stats[key] || 0) : '—'}</div>
          </div>
        ))}
      </div>

      <section className="bg-surface border border-line">
        <div className="border-b border-line px-5 py-3.5">
          <h2 className="m-0 text-[1rem] font-semibold text-ink">Başvuru durum dağılımı</h2>
          <p className="mt-1 mb-0 text-[0.8125rem] text-muted">Veri kaynağı: `/applications/stats/dashboard` (backend hesaplar).</p>
        </div>
        <div className="px-4 py-5" style={{ height: 320 }}>
          {stats ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid stroke="#dce2e4" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#4a6c85', fontSize: 12 }} axisLine={{ stroke: '#dce2e4' }} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: '#4a6c85', fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip cursor={{ fill: '#f4f7f9' }} />
                <Bar dataKey="value" fill="#00426a" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="text-muted">Yükleniyor…</div>}
        </div>
      </section>
    </div>
  );
}
