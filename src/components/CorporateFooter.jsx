import { Link } from 'react-router-dom';

export default function CorporateFooter() {
  return (
    <footer className="mt-16 border-t-2 border-turquoise bg-navy text-white">
      <div className="mx-auto grid max-w-[1180px] gap-8 px-4 py-8 sm:grid-cols-2 sm:px-6">
        <div className="flex items-start gap-4">
          <img
            src="/brand/beun-logo.png"
            alt="ZBEÜ"
            className="h-14 w-auto shrink-0"
            width="306"
            height="306"
          />
          <div className="text-[0.8125rem] leading-relaxed text-white/85">
            <p className="m-0 font-semibold text-white">
              Bilişim Teknolojileri Meslek Yüksekokulu
            </p>
            <p className="mt-1 mb-0">
              Kepez Mh., Hacı Eyüp Sk. No: 1/B, Karadeniz Ereğli / ZONGULDAK
            </p>
            <p className="mt-1 mb-0">
              Sekreterlik: (0372) 319 19 00 / 1226
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 sm:items-end">
          <nav aria-label="Alt gezinme" className="flex flex-wrap gap-x-5 gap-y-2 text-[0.875rem]">
            <Link to="/" className="text-white/90 underline-offset-4 hover:text-turquoise">Ana Sayfa</Link>
            <Link to="/duyurular" className="text-white/90 underline-offset-4 hover:text-turquoise">Duyurular</Link>
            <Link to="/hakkinda" className="text-white/90 underline-offset-4 hover:text-turquoise">Hakkında</Link>
            <Link to="/giris" className="text-white/90 underline-offset-4 hover:text-turquoise">Giriş</Link>
          </nav>
          <p className="m-0 text-[0.8125rem] text-white/70">
            © 2026 Zonguldak Bülent Ecevit Üniversitesi · BTMYO
          </p>
        </div>
      </div>
    </footer>
  );
}
