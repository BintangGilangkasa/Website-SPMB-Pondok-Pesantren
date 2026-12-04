import { useState } from 'react';
import { ArrowRight, Bell, ClipboardCheck, LockKeyhole, Mail, Wallet } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Alert, AuthAlert, Button, Input, PasswordInput } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { landingPageData } from '@/data/landingPageData';
import { SANTRI_PORTAL } from '@/data/santriPortalData';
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
  const tenantId = new URLSearchParams(location.search).get('tenantId') || undefined;
  const institutionName = location.state?.institutionName || landingPageData.institution.name;
  const contactEmail = location.state?.contactEmail || landingPageData.institution.contactEmail;
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    try {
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

            <Alert variant="info" className="mb-5 text-xs leading-5">
              Mode simulasi lokal aktif. Masukkan email valid dan kata sandi minimal 6 karakter untuk membuka portal dengan data contoh. Sesi hanya disimpan di browser ini.
            </Alert>
            <AuthAlert type="error" message={errorMessage} />

            <form onSubmit={handleSubmit} className="mt-5 space-y-5">
              <Input
                id="wali-email"
                name="email"
                label="Email akun wali"
                type="email"
                autoComplete="username"
                required
                leftIcon={Mail}
                size="lg"
                value={formData.email}
                onChange={(event) => {
                  setFormData((current) => ({ ...current, email: event.target.value }));
                  setErrorMessage('');
                }}
                placeholder="nama@email.com"
                className="min-h-12 rounded-xl bg-surface-muted-super-admin py-3 pl-10 pr-4 focus:border-primary-portal-santri focus:bg-white focus:ring-2 focus:ring-primary-portal-santri/15 focus-visible:outline-primary-portal-santri"
              />

              <PasswordInput
                id="wali-password"
                name="password"
                label="Kata sandi"
                showLabel
                autoComplete="current-password"
                required
                value={formData.password}
                onChange={(event) => {
                  setFormData((current) => ({ ...current, password: event.target.value }));
                  setErrorMessage('');
                }}
                focusRingClass="focus:border-primary-portal-santri focus:ring-primary-portal-santri/15 focus-visible:outline-primary-portal-santri"
                className="min-h-12 border-border-super-admin py-3"
              />

              <Button
                type="submit"
                size="lg"
                isLoading={isSubmitting}
                className="group min-h-12 w-full rounded-xl bg-primary-portal-santri py-3 font-bold text-white hover:bg-landing-brand-hover"
              >
                <span>Masuk ke portal</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Button>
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
