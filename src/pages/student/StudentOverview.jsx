import { useEffect, useState } from 'react';
import { getMyApplication } from '../../services/applications.service.js';
import { getMyDiary } from '../../services/diaries.service.js';
import { getUnreadCount } from '../../services/notifications.service.js';

const statusLabels = {
  draft: 'Taslak', submitted: 'Başvuruldu', advisor_approved: 'Danışman Onayı', advisor_rejected: 'Reddedildi', revision_requested: 'Düzeltme İstendi',
  sgk_pending: 'SGK Bekliyor', sgk_completed: 'SGK Tamam', ongoing: 'Staj Devam Ediyor', diary_submitted: 'Defter Teslim', evaluation_pending: 'Değerlendirme Bekliyor',
  completed_success: 'Başarılı', completed_fail: 'Başarısız', cancelled: 'İptal',
};

export default function StudentOverview() {
  const [data, setData] = useState({ app: null, diary: null, unread: 0, error: '' });

  useEffect(() => {
    Promise.allSettled([getMyApplication(), getMyDiary(), getUnreadCount()]).then(([a, d, n]) => {
      setData({
        app: a.status === 'fulfilled' ? a.value : null,
        diary: d.status === 'fulfilled' ? d.value : null,
        unread: n.status === 'fulfilled' ? n.value?.count || 0 : 0,
        error: '',
      });
    });
  }, []);

  const app = data.app;
  const completed = data.diary?.completedCount || 0;
  const stats = [
    { label: 'Başvuru durumu', value: app ? (statusLabels[app.status] || app.status) : 'Başvuru yok' },
    { label: 'Defter ilerlemesi', value: app ? `${completed}/30 gün` : '—' },
    { label: 'SGK durumu', value: app ? (app.sgkStatus || '—') : '—' },
    { label: 'Okunmamış bildirim', value: String(data.unread) },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-surface border border-line px-4 py-4">
            <div className="text-[0.8125rem] text-muted">{s.label}</div>
            <div className="mt-2 text-[1.25rem] font-semibold text-ink">{s.value}</div>
          </div>
        ))}
      </div>

      <section className="bg-surface border border-line">
        <div className="border-b border-line px-5 py-3.5">
          <h2 className="m-0 text-[1rem] font-semibold text-ink">Başvuru özeti</h2>
        </div>
        <div className="px-5 py-5 text-[0.9375rem]">
          {!app ? (
            <p className="m-0 text-muted">Henüz bir staj başvurunuz yok. “Başvuru ve Belgeler” sayfasından başvurunuzu oluşturabilirsiniz.</p>
          ) : (
            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2 m-0">
              {[
                ['Firma', app.companyName],
                ['Dönem', app.periodId?.title || '—'],
                ['Tarih', `${app.startDate || '—'} / ${app.endDate || '—'}`],
                ['Danışman', app.advisorId?.fullName || '—'],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[0.8125rem] text-muted">{k}</dt>
                  <dd className="m-0 mt-0.5 font-medium text-ink">{v || '—'}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>
    </div>
  );
}
