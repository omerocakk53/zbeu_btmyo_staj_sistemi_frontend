import { useAuth } from '../../context/AuthContext.jsx';

export default function SGKOverview() {
  const { user } = useAuth();
  return (
    <div className="bg-surface border border-line px-6 py-6">
      <p className="mono-data m-0 mb-2 text-muted">Üniversite SGK Sorumlusu</p>
      <h2 className="m-0 text-[1.25rem] font-semibold text-ink">Hoş geldiniz, {user?.fullName}</h2>
      <p className="mt-3 mb-0 text-muted">
        Bu rol için görev ekranları sonraki adımda eklenecek. Şu anda hesabınız aktif ve sisteme giriş yapabiliyorsunuz.
      </p>
    </div>
  );
}
