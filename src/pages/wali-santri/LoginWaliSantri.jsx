import { useState } from 'react';
import { ArrowLeft, ArrowRight, Bell, ClipboardCheck, Eye, EyeOff, LockKeyhole, Mail, Wallet } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthAlert } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { landingPageData } from '@/data/landingPageData';
import { SANTRI_PORTAL } from '@/data/santriPortalData';
import { authenticateWaliSantri, isWaliSantriAuthApiConfigured } from '@/services/waliSantriAuthService';
import { getPostLoginPath } from '@/utils/authRedirect';

const portalFeatures = [
  { title: 'Status pendaftaran', icon: ClipboardCheck },
  { title: 'Tagihan dan pembayaran', icon: Wallet },
  { title: 'Informasi dan pengumuman', icon: Bell },
];

export default function LoginWaliSantri() {
  const location = useLocation();
  const navigate = useNavigate();
  const { login } = useAuth();
  const apiConfigured = isWaliSantriAuthApiConfigured();
  const canSimulateLogin = import.meta.env.DEV && !apiConfigured;
  const tenantId = new URLSearchParams(location.search).get('tenantId') || undefined;
  const institutionName = location.state?.institutionName || landingPageData.institution.name;
  const contactEmail = location.state?.contactEmail || landingPageData.institution.contactEmail;
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      if (canSimulateLogin) {
        if (formData.password.length < 6) {
          throw new Error('Kata sandi simulasi harus berisi minimal 6 karakter.');
        }

        const email = formData.email.trim().toLowerCase();
        const user = {
          id: `demo-wali-${email}`,
          name: 'Wali Santri (Simulasi)',
          email,
          role: 'wali_santri',
          tenantId: tenantId || SANTRI_PORTAL.tenantId,
          isDemo: true,
        };
        window.localStorage.removeItem('token');
        login(user);
      } else {
        const { user, token } = await authenticateWaliSantri({ ...formData, tenantId });
        login({ ...user, tenantId: user.tenantId || tenantId }, token);
      }
      navigate(getPostLoginPath(location, '/wali-santri/beranda'), { replace: true });
    } catch (error) {
      setErrorMessage(error.message || 'Login belum berhasil. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-dvh bg-background-super-admin font-sans text-ink-super-admin lg:grid lg:grid-cols-[minmax(20rem,0.92fr)_minmax(0,1.08fr)]">
      <aside className="relative hidden min-h-dvh overflow-hidden bg-sidebar-deep-super-admin px-10 py-10 text-sidebar-foreground-super-admin lg:flex lg:flex-col lg:justify-between xl:px-14 xl:py-12">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-24 h-80 w-80 rounded-full border border-white/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-8 top-40 h-48 w-48 rounded-full border border-white/10" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-admin-institusi text-white">
            <span className="text-lg font-bold">S</span>
          </div>
          <div>
            <p className="text-lg font-bold leading-none tracking-tight text-white">SPMB</p>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-sidebar-muted-super-admin">Portal Wali Santri</p>
          </div>
        </div>

        <div className="relative z-10 my-12 max-w-xl">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-secondary-admin-institusi">Informasi penerimaan santri</p>
          <h2 className="max-w-lg text-3xl font-bold leading-tight text-white xl:text-4xl">Pantau proses santri dari satu tempat.</h2>
          <p className="mt-5 max-w-lg text-sm leading-7 text-sidebar-muted-super-admin">
            Masuk untuk melihat pendaftaran, pembayaran, pengumuman, dan informasi lain dari {institutionName}.
          </p>

          <ul className="mt-9 space-y-3">
            {portalFeatures.map(({ title, icon: Icon }) => (
              <li key={title} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-sidebar-foreground-super-admin">
                <Icon className="h-4 w-4 shrink-0 text-secondary-admin-institusi" aria-hidden="true" />
                {title}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 border-t border-sidebar-border-super-admin/40 pt-5 text-xs text-sidebar-muted-super-admin">
          {institutionName}
        </p>
      </aside>

      <section className="flex min-h-dvh flex-col px-4 py-5 sm:px-6 sm:py-7 lg:px-10 lg:py-8 xl:px-14">
        <header className="mx-auto flex min-h-11 w-full max-w-md items-center justify-between gap-3 lg:max-w-xl">
          <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-primary-portal-santri sm:text-xs">Akun wali</span>
        </header>

        <div className="mx-auto flex w-full max-w-md flex-1 items-center py-8 lg:max-w-xl">
          <div className="w-full rounded-3xl border border-border-super-admin bg-surface-super-admin p-5 shadow-xl shadow-sidebar-deep-super-admin/5 sm:p-8 lg:p-10">
            <div className="mb-7 flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-info-surface text-primary-portal-santri">
                <LockKeyhole className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-ink-super-admin sm:text-2xl">Masuk ke portal wali</h1>
                <p className="mt-1 text-xs leading-5 text-muted-super-admin">Gunakan akun yang terdaftar pada pesantren.</p>
              </div>
            </div>

            {canSimulateLogin && (
              <p role="status" className="mb-5 rounded-xl border border-info-border bg-info-surface px-4 py-3 text-xs leading-5 text-info-foreground">
                Mode simulasi lokal aktif. Masukkan email valid dan kata sandi minimal 6 karakter untuk membuka portal dengan data contoh. Sesi hanya disimpan di browser ini.
              </p>
            )}
            {!apiConfigured && !canSimulateLogin && (
              <p role="status" className="mb-5 rounded-xl border border-warning-border bg-warning-surface px-4 py-3 text-xs leading-5 text-warning-foreground">
                Layanan login belum terhubung ke server. Form ini siap digunakan setelah API autentikasi dikonfigurasi.
              </p>
            )}
            <AuthAlert type="error" message={errorMessage} />

            <form onSubmit={handleSubmit} className="mt-5 space-y-5">
              <div className="space-y-2">
                <label htmlFor="wali-email" className="block text-sm font-semibold text-ink-super-admin">Email akun wali</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute inset-y-0 left-0 my-auto ml-3.5 h-4 w-4 text-muted-super-admin" aria-hidden="true" />
                  <input
                    id="wali-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    required
                    value={formData.email}
                    onChange={(event) => {
                      setFormData((current) => ({ ...current, email: event.target.value }));
                      setErrorMessage('');
                    }}
                    placeholder="nama@email.com"
                    className="min-h-12 w-full rounded-xl border border-border-super-admin bg-surface-muted-super-admin py-3 pl-10 pr-4 text-sm text-ink-super-admin outline-none transition-colors placeholder:text-muted-super-admin focus:border-primary-portal-santri focus:bg-white focus:ring-2 focus:ring-primary-portal-santri/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="wali-password" className="block text-sm font-semibold text-ink-super-admin">Kata sandi</label>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute inset-y-0 left-0 my-auto ml-3.5 h-4 w-4 text-muted-super-admin" aria-hidden="true" />
                  <input
                    id="wali-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={formData.password}
                    onChange={(event) => {
                      setFormData((current) => ({ ...current, password: event.target.value }));
                      setErrorMessage('');
                    }}
                    placeholder="Masukkan kata sandi"
                    className="min-h-12 w-full rounded-xl border border-border-super-admin bg-surface-muted-super-admin py-3 pl-10 pr-12 text-sm text-ink-super-admin outline-none transition-colors placeholder:text-muted-super-admin focus:border-primary-portal-santri focus:bg-white focus:ring-2 focus:ring-primary-portal-santri/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                    aria-controls="wali-password"
                    className="absolute inset-y-0 right-1 my-auto inline-flex h-10 w-10 items-center justify-center rounded-lg text-muted-super-admin hover:bg-surface-accent-super-admin hover:text-ink-super-admin focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-portal-santri"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary-portal-santri px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-landing-brand-hover disabled:cursor-wait disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-portal-santri focus-visible:ring-offset-2"
              >
                {isSubmitting ? (canSimulateLogin ? 'Menyiapkan simulasi...' : 'Memeriksa akun...') : 'Masuk ke portal'}
                {!isSubmitting && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />}
              </button>
            </form>

            <div className="mt-6 flex flex-col gap-3 border-t border-border-super-admin pt-5 text-center text-xs leading-5 text-muted-super-admin sm:flex-row sm:items-center sm:justify-between sm:text-left">
              <Link to="/landing-page" className="min-h-11 rounded-lg px-2 py-3 font-semibold text-primary-portal-santri hover:bg-surface-accent-super-admin focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-portal-santri">
                Lihat informasi penerimaan
              </Link>
              {contactEmail && (
                <a href={`mailto:${contactEmail}`} className="min-h-11 rounded-lg px-2 py-3 hover:bg-surface-accent-super-admin hover:text-primary-portal-santri focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-portal-santri">
                  Butuh bantuan? Hubungi panitia
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
