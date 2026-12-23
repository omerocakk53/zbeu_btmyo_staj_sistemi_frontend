const sections = [
  {
    title: 'Yazılım ne için hazırlandı?',
    body: 'ZBEÜ Bilişim Teknolojileri Meslek Yüksekokulu staj süreçlerinin (başvuru, danışman onayı, SGK bildirimi, günlük staj defteri, değerlendirme ve resmi evrak takibi) tek portal üzerinden yürütülmesi için hazırlanmıştır. Öğrenci, danışman ve yönetici işlemleri aynı veri kaynağı üzerinde, rol bazlı yetkilerle ilerler.',
    note: 'Bu bölüm sonradan sizin sağlayacağınız ayrıntılı metinle güncellenecek.',
  },
  {
    title: 'Kim tarafından hazırlandı?',
    body: 'Bu yazılım, ZBEÜ BTMYO staj süreçlerinin dijitalleştirilmesi amacıyla geliştirilmiştir. Geliştiren kişi/ekip bilgisi ve proje detayları bu alanda paylaşılacaktır.',
    note: 'Ad-soyad, bölüm, danışman veya proje bilgilerini bana ilettiğinizde buraya yerleştirilecek.',
  },
  {
    title: 'Sistem nasıl çalışır?',
    body: 'Tüm başvuru, defter, talep ve değerlendirme işlemleri Node.js/Express API tarafından yönetilir. Web arayüzü yalnızca bu API üzerinden veri alır ve gönderir; iş kuralları ve hesaplamalar sunucu tarafında uygulanır. Böylece süreçler izlenebilir ve kayıt altındadır.',
    note: null,
  },
];

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6">
      <div className="mb-6 border-b border-line pb-5">
        <h1 className="m-0 text-[2rem] font-semibold tracking-[-0.02em] text-ink">Hakkında</h1>
        <p className="mt-2 mb-0 max-w-[68ch] text-muted">
          Staj Bilgilendirme Portalı'nın amacı, kapsamı ve hazırlanışı hakkında bilgiler.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="bg-surface border border-line">
          {sections.map((section) => (
            <section key={section.title} className="border-b border-line px-6 py-6 last:border-b-0 sm:px-8">
              <h2 className="m-0 text-[1.125rem] font-semibold text-ink">{section.title}</h2>
              <p className="mt-3 mb-0 leading-relaxed text-muted">{section.body}</p>
              {section.note && (
                <p className="mt-4 mb-0 border-l-2 border-turquoise bg-ground px-3 py-2 text-[0.8125rem] text-muted">
                  {section.note}
                </p>
              )}
            </section>
          ))}
        </div>

        <aside className="bg-surface border border-line self-start">
          <div className="border-b border-line px-5 py-3.5">
            <h2 className="m-0 text-[1rem] font-semibold text-ink">Kapsam</h2>
          </div>
          <ul className="m-0 list-none p-0 text-[0.875rem]">
            {[
              'Staj başvurusu ve evrak yükleme',
              'Danışman onayı / iade / red',
              'SGK giriş bildirimi takibi',
              '30 iş günü staj defteri',
              'İşsizlik fonu formu ve dekont',
              'Ek-3 / Ek-4 değerlendirme',
              'Resmi yazı ve sözleşme çıktıları',
            ].map((item) => (
              <li key={item} className="border-b border-line px-5 py-2.5 text-muted last:border-b-0">
                {item}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </main>
  );
}
