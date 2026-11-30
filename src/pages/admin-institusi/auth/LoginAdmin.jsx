import { useState } from 'react';
import { ArrowLeft, ArrowRight, Building2 } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AuthSplitLayout } from '@/components/auth';
import { AuthAlert, Button, Input, PasswordInput } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { getPostLoginPath } from '@/utils/authRedirect';

const adminFeatures = [
  { title: 'Pendaftaran dan verifikasi', description: 'Kelola data pendaftar serta pemeriksaan berkas.' },
  { title: 'Pembayaran santri', description: 'Pantau tagihan dan konfirmasi pembayaran.' },
  { title: 'Seleksi dan pelaporan', description: 'Atur tahapan seleksi dan lihat ringkasan hasil.' },
];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginAdmin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [isForgotMode, setIsForgotMode] = useState(false);
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [resetEmail, setResetEmail] = useState('');
  const [alertState, setAlertState] = useState({ type: 'error', message: '' });
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (event) => {
    event.preventDefault();
    if (!emailPattern.test(formData.email.trim()) || !formData.password.trim()) {
      setAlertState({ type: 'error', message: 'Masukkan email staf yang valid dan kata sandi.' });
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      login({
        name: 'Admin Panitia Al-Falah',
        email: formData.email.trim(),
        role: 'admin_institusi',
        tenant: 'al-falah',
      });
      navigate(getPostLoginPath(location, '/admin-institusi/dashboard'), { replace: true });
    }, 800);
  };

  const handleReset = (event) => {
    event.preventDefault();
    if (!emailPattern.test(resetEmail.trim())) {
      setAlertState({ type: 'error', message: 'Masukkan email staf yang valid.' });
      return;
    }
    setAlertState({
      type: 'success',
      message: `Instruksi pemulihan sandi telah dikirim ke ${resetEmail.trim()}.`,
    });
  };

  const returnToLogin = () => {
    setIsForgotMode(false);
    setAlertState({ type: 'error', message: '' });
  };

  return (
    <AuthSplitLayout
      brand="SPMB"
      brandDetail="Admin institusi"
      brandIcon={Building2}
      eyebrow="BACK OFFICE"
      title={isForgotMode ? 'Pulihkan kata sandi' : 'Selamat datang kembali'}
      description={isForgotMode ? 'Masukkan email staf yang terdaftar untuk menerima instruksi pemulihan.' : 'Masuk untuk mengelola proses penerimaan santri di institusi Anda.'}
      panelEyebrow="PANEL OPERASIONAL"
      panelTitle="Seluruh proses penerimaan dalam satu panel."
      panelDescription="Gunakan back office untuk mengatur alur kerja harian dan menjaga data penerimaan tetap tertata."
      features={adminFeatures}
      footer="SPMB · Back Office Institusi"
    >
      <AuthAlert type={alertState.type} message={alertState.message} />

      {!isForgotMode ? (
        <form onSubmit={handleLogin} className="space-y-5" noValidate>
          <Input
            name="admin-email"
            label="Email staf atau panitia"
            type="email"
            autoComplete="username"
            required
            value={formData.email}
            onChange={(event) => {
              setFormData((current) => ({ ...current, email: event.target.value }));
              setAlertState({ type: 'error', message: '' });
            }}
            placeholder="panitia@pesantren.sch.id"
            className="min-h-12 rounded-xl border-[#818D9A] bg-surface-muted-super-admin px-4 py-3 text-sm focus:border-primary-admin-institusi focus:ring-2 focus:ring-primary-admin-institusi/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-admin-institusi"
          />

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <label htmlFor="admin-password" className="text-sm font-semibold text-ink-super-admin">Kata sandi</label>
              <button
                type="button"
                onClick={() => {
                  setIsForgotMode(true);
                  setResetEmail(formData.email);
                  setAlertState({ type: 'error', message: '' });
                }}
                className="inline-flex min-h-11 items-center rounded-lg px-2 text-xs font-semibold text-primary-admin-institusi hover:bg-surface-accent-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-admin-institusi"
              >
                Lupa sandi?
              </button>
            </div>
            <PasswordInput
              id="admin-password"
              autoComplete="current-password"
              required
              value={formData.password}
              onChange={(event) => {
                setFormData((current) => ({ ...current, password: event.target.value }));
                setAlertState({ type: 'error', message: '' });
              }}
              focusRingClass="focus:border-primary-admin-institusi focus:ring-primary-admin-institusi/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-admin-institusi"
            />
          </div>

          <Button
            type="submit"
            size="lg"
            isLoading={isLoading}
            className="mt-1 min-h-12 w-full rounded-xl bg-primary-admin-institusi py-3 text-on-emphasis-super-admin hover:bg-primary-hover-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-admin-institusi"
          >
            <span>Masuk ke back office</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </form>
      ) : (
        <form onSubmit={handleReset} className="space-y-5">
          <Input
            name="admin-reset-email"
            label="Email staf terdaftar"
            type="email"
            autoComplete="email"
            required
            value={resetEmail}
            onChange={(event) => setResetEmail(event.target.value)}
            placeholder="panitia@pesantren.sch.id"
            className="min-h-12 rounded-xl border-[#818D9A] bg-surface-muted-super-admin px-4 py-3 text-sm focus:border-primary-admin-institusi focus:ring-2 focus:ring-primary-admin-institusi/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-admin-institusi"
          />

          <Button
            type="submit"
            size="lg"
            className="min-h-12 w-full rounded-xl bg-primary-admin-institusi py-3 text-on-emphasis-super-admin hover:bg-primary-hover-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-admin-institusi"
          >
            Kirim instruksi pemulihan
          </Button>

          <button
            type="button"
            onClick={returnToLogin}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg text-sm font-semibold text-muted-super-admin hover:bg-surface-muted-super-admin hover:text-ink-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-admin-institusi"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali ke form masuk
          </button>
        </form>
      )}
    </AuthSplitLayout>
  );
}
