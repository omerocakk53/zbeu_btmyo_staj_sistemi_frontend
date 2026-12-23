import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const navItems = [
  { to: '/', label: 'Ana Sayfa', end: true },
  { to: '/duyurular', label: 'Duyurular' },
  { to: '/hakkinda', label: 'Hakkında' },
  { to: '/giris', label: 'Giriş' },
];

export default function CorporateHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user } = useAuth();
  const panelPath = user?.role === 'admin' ? '/yonetim' : user?.role === 'advisor' ? '/danisman' : user?.role === 'student' ? '/ogrenci' : user?.role === 'universitesgksorumlusu' ? '/sgk-sorumlu' : null;

  return (
    <header className="bg-navy text-white border-b-2 border-turquoise">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
        <div className="flex min-h-[76px] items-center justify-between gap-4 py-2">
          <Link to="/" className="flex items-center gap-3 no-underline text-white hover:text-white">
            <img
              src="/brand/btmyo-logo.png"
              alt="Bilişim Teknolojileri Meslek Yüksekokulu"
              className="h-[52px] w-auto bg-white px-1.5 py-0.5"
              width="380"
              height="142"
            />
            <span className="hidden border-l border-white/25 pl-3 text-[0.8125rem] leading-snug text-white/90 sm:block">
              Zonguldak Bülent Ecevit Üniversitesi
              <span className="block font-semibold text-white">Staj Bilgilendirme Portalı</span>
            </span>
          </Link>

          <img
            src="/brand/beun-logo.png"
            alt="ZBEÜ Kurumsal Logo"
            className="h-[50px] w-auto"
            width="306"
            height="306"
          />
        </div>
      </div>

      <nav aria-label="Ana gezinme" className="bg-surface text-ink border-b border-line">
        <div className="mx-auto flex max-w-[1180px] items-center justify-between px-4 sm:px-6">
          <ul className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `inline-block border-b-2 px-4 py-3 text-[0.875rem] font-medium no-underline transition-colors ${
                      isActive
                        ? 'border-turquoise text-navy'
                        : 'border-transparent text-muted hover:border-line hover:text-navy'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>

          <div className="hidden items-center gap-4 text-[0.8125rem] md:flex">
            {panelPath && <Link to={panelPath} className="font-medium text-navy no-underline hover:text-blue">Panele git</Link>}
            <span className="text-muted">BTMYO · Karadeniz Ereğli</span>
          </div>

          <button
            type="button"
            className="my-2 border border-line px-3 py-1.5 text-[0.875rem] font-medium text-navy md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((v) => !v)}
          >
            Menü
          </button>
        </div>

        {menuOpen && (
          <ul id="mobile-nav" className="border-t border-line px-4 py-2 md:hidden">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `block border-b border-line px-2 py-2.5 text-[0.875rem] no-underline ${
                      isActive ? 'font-semibold text-navy' : 'text-muted'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        )}
      </nav>
    </header>
  );
}
