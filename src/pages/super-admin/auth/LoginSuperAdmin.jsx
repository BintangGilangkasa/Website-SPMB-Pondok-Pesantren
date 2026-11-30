import { useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import logo from '@/assets/icons/tki.svg';
import { AuthSplitLayout } from '@/components/auth';
import { AuthAlert, Button, Input, PasswordInput } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { getPostLoginPath } from '@/utils/authRedirect';

const superAdminFeatures = [
  { title: 'Tenant dan institusi', description: 'Kelola organisasi serta status layanan setiap tenant.' },
  { title: 'Pengguna dan akses', description: 'Atur akun platform dan hak akses administrator.' },
  { title: 'Pemantauan platform', description: 'Tinjau transaksi, aktivitas, dan konfigurasi sistem.' },
];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginSuperAdmin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [isForgotMode, setIsForgotMode] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const [isResetLoading, setIsResetLoading] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!emailPattern.test(formData.email.trim()) || !formData.password.trim()) {
      setErrorMsg('Masukkan email administrator yang valid dan kata sandi.');
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      login({ name: 'Super Admin TKI', email: formData.email.trim(), role: 'super_admin' });
      navigate(getPostLoginPath(location, '/super-admin/dashboard'), { replace: true });
    }, 800);
  };

  const handleResetRequest = (event) => {
    event.preventDefault();
    if (!emailPattern.test(resetEmail.trim())) {
      setErrorMsg('Masukkan email administrator yang valid.');
      return;
    }

    setIsResetLoading(true);
    setTimeout(() => {
      setIsResetLoading(false);
      setErrorMsg('');
      setResetSent(true);
    }, 800);
  };

  const switchToForgotMode = () => {
    setIsForgotMode(true);
    setResetEmail(formData.email);
    setResetSent(false);
    setErrorMsg('');
  };

  const switchToLoginMode = () => {
    setIsForgotMode(false);
    setResetSent(false);
    setErrorMsg('');
  };

  return (
    <AuthSplitLayout
      brand="SPMB"
      brandDetail="Super Admin Platform"
      brandIcon={ShieldCheck}
      brandImage={logo}
      brandImageAlt="Logo PT TKI"
      eyebrow="AKSES PLATFORM"
      title={isForgotMode ? 'Pulihkan kata sandi' : 'Selamat datang kembali'}
      description={isForgotMode ? 'Masukkan email administrator untuk menerima instruksi pemulihan akses.' : 'Masuk ke console untuk mengelola tenant dan layanan platform SPMB.'}
      panelEyebrow="CONSOLE PLATFORM"
      panelTitle="Kendali platform dari satu tempat."
      panelDescription="Kelola akses dan layanan lintas institusi dengan ringkasan operasional yang terpusat."
      features={superAdminFeatures}
      footer="PT Teknologi Kartu Indonesia"
    >
      <AuthAlert type="error" message={errorMsg} />

      {!isForgotMode ? (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <Input
            name="super-admin-email"
            label="Email administrator platform"
            type="email"
            autoComplete="username"
            required
            value={formData.email}
            onChange={(event) => {
              setFormData((current) => ({ ...current, email: event.target.value }));
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="superadmin@tki.co.id"
            className="min-h-12 rounded-xl border-[#818D9A] bg-surface-muted-super-admin px-4 py-3 text-sm focus:border-primary-super-admin focus:ring-2 focus:ring-primary-super-admin/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin"
          />

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="super-admin-password" className="text-sm font-semibold text-ink-super-admin">Kata sandi</label>
              <button
                type="button"
                onClick={switchToForgotMode}
                className="inline-flex min-h-11 items-center rounded-lg px-2 text-xs font-semibold text-primary-super-admin hover:bg-surface-accent-super-admin hover:text-primary-hover-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin"
              >
                Lupa sandi?
              </button>
            </div>
            <PasswordInput
              id="super-admin-password"
              autoComplete="current-password"
              required
              value={formData.password}
              onChange={(event) => {
                setFormData((current) => ({ ...current, password: event.target.value }));
                if (errorMsg) setErrorMsg('');
              }}
              focusRingClass="focus:border-primary-super-admin focus:ring-primary-super-admin/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin"
            />
          </div>

          <Button
            type="submit"
            size="lg"
            isLoading={isLoading}
            className="mt-1 min-h-12 w-full rounded-xl bg-primary-super-admin py-3 text-on-emphasis-super-admin hover:bg-primary-hover-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin"
          >
            <span>Masuk ke console</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>
      ) : (
        <div className="space-y-5">
          {!resetSent ? (
            <form onSubmit={handleResetRequest} className="space-y-5" noValidate>
              <Input
                name="super-admin-reset-email"
                label="Email administrator terdaftar"
                type="email"
                autoComplete="email"
                required
                value={resetEmail}
                onChange={(event) => {
                  setResetEmail(event.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                placeholder="superadmin@tki.co.id"
                className="min-h-12 rounded-xl border-[#818D9A] bg-surface-muted-super-admin px-4 py-3 text-sm focus:border-primary-super-admin focus:ring-2 focus:ring-primary-super-admin/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin"
              />
              <Button
                type="submit"
                size="lg"
                isLoading={isResetLoading}
                className="min-h-12 w-full rounded-xl bg-primary-super-admin py-3 text-on-emphasis-super-admin hover:bg-primary-hover-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin"
              >
                <span>Kirim instruksi pemulihan</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </form>
          ) : (
            <div role="status" aria-live="polite" className="space-y-4 rounded-2xl border border-success-border bg-success-surface p-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success-foreground" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-bold text-success-foreground">Instruksi pemulihan siap</h2>
                  <p className="mt-1 text-xs leading-5 text-ink-super-admin">Permintaan pemulihan untuk {resetEmail} telah diproses.</p>
                </div>
              </div>
              <Button
                type="button"
                size="md"
                onClick={() => navigate(`/super-admin/reset-password?email=${encodeURIComponent(resetEmail)}&token=simulasi-token-tki`)}
                className="min-h-11 w-full rounded-xl bg-primary-super-admin text-white hover:bg-primary-hover-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin"
              >
                Buka halaman atur ulang sandi
              </Button>
            </div>
          )}

          <button
            type="button"
            onClick={switchToLoginMode}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-lg px-3 text-sm font-semibold text-muted-super-admin hover:bg-surface-muted-super-admin hover:text-primary-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin"
          >
            Kembali ke halaman masuk
          </button>
        </div>
      )}
    </AuthSplitLayout>
  );
}
