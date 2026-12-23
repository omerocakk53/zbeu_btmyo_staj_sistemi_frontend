import { useState } from 'react';
import { login } from '../services/auth.service.js';

const roleRoutes = {
  student: '/ogrenci',
  advisor: '/danisman',
  admin: '/yonetim',
};

export default function LoginPage() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [status, setStatus] = useState({ loading: false, error: '', user: null });

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus({ loading: true, error: '', user: null });
    try {
      const result = await login(identifier.trim(), password);
      setStatus({ loading: false, error: '', user: result.user });
    } catch (err) {
      setStatus({ loading: false, error: err.message, user: null });
    }
  }

  return (
    <main className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6">
      <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
        <div>
          <p className="mono-data m-0 mb-2 text-muted">Kurumsal erişim</p>
          <h1 className="m-0 text-[2rem] font-semibold tracking-[-0.02em] text-ink sm:text-[2.5rem]">
            Stajınız için giriş yapın
          </h1>
          <p className="mt-3 mb-0 max-w-[60ch] text-muted">
            Öğrenci, danışman ve yönetici hesapları aynı giriş ekranını kullanır.
            Yetkinize uygun panele yönlendirilirsiniz.
          </p>

          <div className="mt-8 border-t border-line pt-6 text-[0.875rem] text-muted">
            <p className="mt-0 mb-2 font-medium text-ink">Giriş bilgileri</p>
            <ul className="m-0 space-y-1.5 pl-5">
              <li>Öğrenciler: e-posta adresi veya öğrenci numarası</li>
              <li>Danışman / yönetim: kurumsal e-posta adresi</li>
              <li>Şifrenizi bilmiyorsanız staj koordinatörlüğüne başvurun</li>
            </ul>
          </div>
        </div>

        <section className="bg-surface border border-line self-start">
          <div className="border-b border-line px-6 py-4">
            <h2 className="m-0 text-[1.125rem] font-semibold text-ink">Sisteme giriş</h2>
          </div>

          <form className="space-y-4 px-6 py-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="identifier" className="mb-1.5 block text-[0.875rem] font-medium text-ink">
                E-posta veya öğrenci no
              </label>
              <input
                id="identifier"
                name="identifier"
                type="text"
                autoComplete="username"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                className="field-input"
                placeholder="ornek@std.beun.edu.tr"
                aria-invalid={Boolean(status.error)}
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-1.5 block text-[0.875rem] font-medium text-ink">
                Şifre
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field-input"
                aria-invalid={Boolean(status.error)}
              />
            </div>

            {status.error && (
              <div role="alert" className="border border-crimson/30 bg-[#fff7f7] px-3 py-2.5 text-[0.875rem] text-crimson">
                {status.error}
              </div>
            )}

            {status.user && (
              <div role="status" className="border border-turquoise/40 bg-pinned px-3 py-2.5 text-[0.875rem] text-navy">
                Giriş başarılı. Hoş geldiniz, <strong>{status.user.fullName}</strong>.{' '}
                {roleRoutes[status.user.role]
                  ? 'Panel yönlendirmesi bir sonraki aşamada bağlanacak.'
                  : 'Rolünüz için panel bulunamadı.'}
              </div>
            )}

            <button type="submit" className="btn-primary w-full" disabled={status.loading}>
              {status.loading ? 'Giriş yapılıyor…' : 'Giriş yap'}
            </button>
          </form>

          <div className="border-t border-line px-6 py-4 text-[0.8125rem] text-muted">
            Giriş işlemi backend API üzerinden doğrulanır.
          </div>
        </section>
      </div>
    </main>
  );
}
