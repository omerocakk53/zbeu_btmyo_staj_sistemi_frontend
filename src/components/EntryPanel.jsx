import { Link } from 'react-router-dom';

const processSteps = [
  ['Başvuru ve evrak', 'Dönem, firma ve staj bilgileri girilir; belgeler yüklenir.'],
  ['Danışman onayı', 'Bölüm staj danışmanı başvuruyu inceler ve karar bildirir.'],
  ['SGK bildirimi', 'Onaylanan başvurular için SGK giriş işlemi yürütülür.'],
  ['Günlük staj defteri', '30 iş günü boyunca günlük çalışma kayıtları tutulur.'],
  ['Değerlendirme', 'Defter tesliminden sonra danışman ve komisyon kararı açıklanır.'],
];

export default function EntryPanel() {
  return (
    <aside className="space-y-6">
      <section className="bg-surface border border-line">
        <div className="bg-navy px-5 py-4 text-white">
          <h2 className="m-0 text-[1.125rem] font-semibold">Stajınız için giriş yapın</h2>
        </div>
        <div className="px-5 py-5">
          <p className="mt-0 mb-5 text-[0.9375rem] text-muted">
            Staj başvurunuzu oluşturmak, günlük defterinizi kaydetmek ve onay süreçlerinizi
            izlemek için kurumsal hesabınızla giriş yapın.
          </p>
          <Link to="/giris" className="btn-entry w-full no-underline">
            Giriş yap
          </Link>
          <p className="mt-4 mb-0 text-[0.8125rem] text-muted">
            Öğrenciler e-posta adresi veya öğrenci numarasıyla giriş yapabilir.
          </p>
        </div>
      </section>

      <section className="bg-surface border border-line">
        <div className="border-b border-line px-5 py-3.5">
          <h2 className="m-0 text-[1rem] font-semibold text-ink">Staj süreci</h2>
        </div>
        <ul className="m-0 list-none p-0">
          {processSteps.map(([title, text]) => (
            <li key={title} className="border-b border-line px-5 py-3.5 last:border-b-0">
              <div className="font-medium text-ink">{title}</div>
              <div className="mt-0.5 text-[0.8125rem] leading-relaxed text-muted">{text}</div>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}
