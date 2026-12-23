import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const navByRole = {
  student: [
    { to: '/ogrenci', label: 'Genel Bakış', end: true },
    { to: '/ogrenci/basvuru', label: 'Başvurum' },
    { to: '/ogrenci/belgeler', label: 'Belgelerim' },
    { to: '/ogrenci/defter', label: 'Staj Defteri' },
    { to: '/ogrenci/talepler', label: 'Talepler' },
    { to: '/ogrenci/bildirimler', label: 'Bildirimler' },
  ],
  advisor: [
    { to: '/danisman', label: 'Genel Bakış', end: true },
    { to: '/danisman/basvurular', label: 'Başvurular' },
    { to: '/danisman/belgeler', label: 'Belgeler' },
    { to: '/danisman/defterler', label: 'Defterler' },
    { to: '/danisman/talepler', label: 'Talepler' },
  ],
  admin: [
    { to: '/yonetim', label: 'Genel Bakış', end: true },
    { to: '/yonetim/kullanicilar', label: 'Kullanıcılar' },
    { to: '/yonetim/basvurular', label: 'Başvurular' },
    { to: '/yonetim/sablonlar', label: 'Belge Şablonları' },
    { to: '/yonetim/sgk', label: 'SGK' },
    { to: '/yonetim/donemler', label: 'Dönemler' },
    { to: '/yonetim/duyurular', label: 'Duyurular' },
  ],
  universitesgksorumlusu: [
    { to: '/sgk-sorumlu', label: 'Genel Bakış', end: true },
  ],
};

const roleLabel = { student: 'Öğrenci', advisor: 'Danışman', admin: 'Yönetici', universitesgksorumlusu: 'Üniversite SGK Sorumlusu' };

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const items = navByRole[user?.role] || [];

  return (
    <main className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="mono-data m-0 mb-1 text-muted">{roleLabel[user?.role] || 'Panel'}</p>
          <h1 className="m-0 text-[1.75rem] font-semibold tracking-[-0.02em] text-ink">
            {user?.fullName}
          </h1>
          <p className="mt-1 mb-0 text-[0.875rem] text-muted">{user?.email}</p>
        </div>
        <button type="button" onClick={logout} className="border border-line bg-surface px-4 py-2 text-[0.875rem] font-medium text-navy hover:border-muted">
          Çıkış yap
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <aside className="bg-surface border border-line self-start">
          <nav aria-label="Panel menüsü">
            <ul className="m-0 list-none p-0">
              {items.map((item) => (
                <li key={item.to} className="border-b border-line last:border-b-0">
                  <NavLink to={item.to} end={item.end} className={({ isActive }) => `block px-4 py-3 text-[0.875rem] no-underline ${isActive ? 'bg-pinned font-semibold text-navy' : 'text-muted hover:text-navy'}`}>
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </main>
  );
}
