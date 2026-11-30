import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ShieldCheck, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import logo from '@/assets/icons/tki.svg';
import { AuthSplitLayout } from '@/components/auth';
import { AuthAlert, Button, ModalConfirm, PasswordInput } from '@/components/ui';

const superAdminFeatures = [
  { title: 'Tenant dan institusi', description: 'Kelola organisasi serta status layanan setiap tenant.' },
  { title: 'Pengguna dan akses', description: 'Atur akun platform dan hak akses administrator.' },
  { title: 'Pemantauan platform', description: 'Tinjau transaksi, aktivitas, dan konfigurasi sistem.' },
];

export default function ResetPasswordSuperAdmin() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const targetEmail = queryParams.get('email') || location.state?.email || 'superadmin@tki.co.id';
  const resetToken = queryParams.get('token') || location.state?.token || '';
  const [formData, setFormData] = useState({ password: '', confirmPassword: '' });
  const [errorMsg, setErrorMsg] = useState(resetToken ? '' : 'Tautan pemulihan kata sandi tidak valid atau sudah kedaluwarsa.');
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const hasMinLength = formData.password.length >= 8;
  const hasUppercase = /[A-Z]/.test(formData.password);
  const hasNumber = /\d/.test(formData.password);
  const isPasswordStrong = hasMinLength && hasUppercase && hasNumber;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
    if (errorMsg) setErrorMsg('');
  };

  const handlePreSubmit = (event) => {
    event.preventDefault();
    setErrorMsg('');

    if (!resetToken) {
      setErrorMsg('Tautan pemulihan kata sandi tidak valid atau sudah kedaluwarsa.');
      return;
    }
    if (!formData.password.trim() || !formData.confirmPassword.trim()) {
      setErrorMsg('Kata sandi baru dan konfirmasi kata sandi wajib diisi.');
      return;
    }
    if (!isPasswordStrong) {
      setErrorMsg('Kata sandi belum memenuhi seluruh standar keamanan Super Admin.');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setErrorMsg('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }

    setIsConfirmOpen(true);
  };

  const handleConfirmReset = () => {
    setIsConfirmOpen(false);
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setIsSuccess(true);
    }, 900);
  };

  return (
    <AuthSplitLayout
      brand="SPMB"
      brandDetail="Super Admin Platform"
      brandIcon={ShieldCheck}
      brandImage={logo}
      brandImageAlt="Logo PT TKI"
      eyebrow="PEMULIHAN AKUN"
      title={isSuccess ? 'Kata sandi diperbarui' : 'Atur ulang kata sandi'}
      description={isSuccess
        ? 'Kata sandi akun administrator telah diperbarui.'
        : <>Pemulihan akses untuk akun <span className="font-semibold text-ink-super-admin">{targetEmail}</span>.</>}
      panelEyebrow="CONSOLE PLATFORM"
      panelTitle="Kendali platform dari satu tempat."
      panelDescription="Kelola akses dan layanan lintas institusi dengan ringkasan operasional yang terpusat."
      features={superAdminFeatures}
      footer="PT Teknologi Kartu Indonesia"
    >
      {!isSuccess ? (
        <>
          <AuthAlert type="error" message={errorMsg} />
          <form onSubmit={handlePreSubmit} className="space-y-5" noValidate>
            <div className="space-y-2">
              <label htmlFor="new-password" className="text-sm font-semibold text-ink-super-admin">Kata sandi baru</label>
              <PasswordInput
                id="new-password"
                name="password"
                label="Kata sandi baru"
                autoComplete="new-password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="Masukkan kata sandi baru"
                focusRingClass="focus:border-primary-super-admin focus:ring-primary-super-admin/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="confirm-password" className="text-sm font-semibold text-ink-super-admin">Konfirmasi kata sandi</label>
              <PasswordInput
                id="confirm-password"
                name="confirmPassword"
                label="Konfirmasi kata sandi baru"
                autoComplete="new-password"
                required
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Ketik ulang kata sandi baru"
                focusRingClass="focus:border-primary-super-admin focus:ring-primary-super-admin/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin"
              />
            </div>

            <div className="space-y-2 rounded-xl border border-border-super-admin bg-surface-muted-super-admin p-4">
              <p className="text-sm font-semibold text-ink-super-admin">Syarat kata sandi</p>
              {[
                { valid: hasMinLength, label: 'Minimal 8 karakter' },
                { valid: hasUppercase, label: 'Minimal 1 huruf kapital (A-Z)' },
                { valid: hasNumber, label: 'Minimal 1 angka (0-9)' },
              ].map(({ valid, label }) => (
                <p key={label} className={`flex items-center gap-2 text-xs font-medium ${valid ? 'text-success-foreground' : 'text-muted-super-admin'}`}>
                  {valid ? <Check className="h-4 w-4" aria-hidden="true" /> : <X className="h-4 w-4" aria-hidden="true" />}
                  {label}
                </p>
              ))}
            </div>

            <Button
              type="submit"
              size="lg"
              isLoading={isLoading}
              className="min-h-12 w-full rounded-xl bg-primary-super-admin py-3 text-on-emphasis-super-admin hover:bg-primary-hover-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin"
            >
              <span>Simpan kata sandi baru</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>

          <div className="border-t border-border-super-admin pt-4">
            <Link to="/super-admin/login" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-muted-super-admin hover:bg-surface-muted-super-admin hover:text-primary-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke halaman masuk
            </Link>
          </div>
        </>
      ) : (
        <div role="status" aria-live="polite" className="space-y-5 rounded-2xl border border-success-border bg-success-surface p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-success-foreground"><CheckCircle2 className="h-5 w-5" aria-hidden="true" /></span>
            <div>
              <h2 className="text-sm font-bold text-success-foreground">Kata sandi berhasil diperbarui</h2>
              <p className="mt-1 text-xs leading-5 text-muted-super-admin">Anda dapat kembali masuk ke console platform.</p>
            </div>
          </div>
          <Button
            type="button"
            size="lg"
            onClick={() => navigate('/super-admin/login')}
            className="min-h-12 w-full rounded-xl bg-primary-super-admin py-3 text-white hover:bg-primary-hover-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin"
          >
            Masuk ke console <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      )}

      <ModalConfirm
        isOpen={isConfirmOpen}
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={handleConfirmReset}
        title="Konfirmasi perubahan kata sandi"
        description="Kata sandi baru akan berlaku untuk akun administrator ini."
        confirmText="Perbarui kata sandi"
        cancelText="Periksa kembali"
        variant="primary"
      />
    </AuthSplitLayout>
  );
}
