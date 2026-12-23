import { useEffect, useState } from 'react';
import { getLoginChallenge, login } from '../services/auth.service.js';

const roleRoutes = {
  student: '/ogrenci',
  advisor: '/danisman',
  admin: '/yonetim',
};

const demoAccounts = [
  { role: 'Öğrenci', identifier: 'ege.can@std.beun.edu.tr', password: '123456', note: 'Başvuru, defter ve talepler' },
  { role: 'Danışman', identifier: 'ziya.dirlik@beun.edu.tr', password: '123456', note: 'Onay, değerlendirme ve takip' },
  { role: 'Yönetici', identifier: 'admin@beun.edu.tr', password: 'admin123', note: 'Dönem, SGK ve genel yönetim' },
];

export default function LoginPage() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [website, setWebsite] = useState(''); // honeypot (botlar doldurur, insanlar gormez)
  const [challenge, setChallenge] = useState(null);
  const [status, setStatus] = useState({ loading: false, error: '', user: null });

  async function loadChallenge() {
    try {
      const data = await getLoginChallenge();
      // formStartedAt istemci tarafinda da tutulur (minimum doldurma suresi kontrolu)
      setChallenge({ challengeToken: data.challengeToken, formStartedAt: Date.now() });
    } catch {
      setChallenge(null);
    }
  }

  useEffect(() => {
    loadChallenge();
  }, []);

  async function quickLogin(account) {
    setIdentifier(account.identifier);
    setPassword(account.password);
    setStatus({ loading: true, error: '', user: null });
    try {
      const activeChallenge = challenge || (await getLoginChallenge());
      const result = await login({
        identifier: account.identifier,
        password: account.password,
        website,
        challengeToken: activeChallenge.challengeToken,
        // hizli tiklamada da makul bir sure gecsin
        formStartedAt: Math.min(activeChallenge.formStartedAt || Date.now(), Date.now() - 1300),
      });
      setStatus({ loading: false, error: '', user: result.user });
    } catch (err) {
      setStatus({ loading: false, error: err.message, user: null });
      loadChallenge();
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus({ loading: true, error: '', user: null });
    try {
      const activeChallenge = challenge || (await getLoginChallenge());
      const result = await login({
        identifier: identifier.trim(),
        password,
        website,
        challengeToken: activeChallenge.challengeToken,
        formStartedAt: Math.min(activeChallenge.formStartedAt || Date.now(), Date.now() - 1300),
      });
      setStatus({ loading: false, error: '', user: result.user });
    } catch (err) {
      setStatus({ loading: false, error: err.message, user: null });
      loadChallenge();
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

          <form className="relative space-y-4 px-6 py-6" onSubmit={handleSubmit}>
            {/* Honeypot: botlar doldurabilir, gercek kullanici gormez */}
            <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
              <label htmlFor="website">Web sitesi</label>
              <input
                id="website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>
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

          <div className="border-t border-line px-6 py-4">
            <p className="m-0 mb-3 text-[0.8125rem] font-medium text-ink">Hızlı giriş (demo)</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {demoAccounts.map((account) => (
                <button
                  key={account.role}
                  type="button"
                  disabled={status.loading}
                  onClick={() => quickLogin(account)}
                  className="border border-line bg-ground px-3 py-3 text-left transition-colors hover:border-navy hover:bg-surface disabled:cursor-not-allowed disabled:opacity-55"
                >
                  <span className="block text-[0.875rem] font-semibold text-navy">{account.role}</span>
                  <span className="mt-1 block text-[0.75rem] leading-snug text-muted">{account.note}</span>
                </button>
              ))}
            </div>
            <p className="mt-3 mb-0 text-[0.75rem] text-muted">
              Demo hesapla tek tıkla giriş yapar (API üzerinden).
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
