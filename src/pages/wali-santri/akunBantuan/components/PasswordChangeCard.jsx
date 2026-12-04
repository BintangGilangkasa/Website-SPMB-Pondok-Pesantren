import { useState } from 'react';
import { Check, Circle, KeyRound } from 'lucide-react';
import { Alert, Button, PasswordInput } from '@/components/ui';

const emptyForm = { currentPassword: '', newPassword: '', confirmation: '' };

export default function PasswordChangeCard() {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState('');
  const meetsLength = form.newPassword.length >= 8;
  const matches = Boolean(form.confirmation) && form.confirmation === form.newPassword;

  const updateField = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({
      ...current,
      [field]: '',
      ...(field === 'newPassword' || field === 'confirmation' ? { confirmation: '' } : {}),
    }));
    setFeedback('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (!form.currentPassword) nextErrors.currentPassword = 'Masukkan kata sandi saat ini.';
    if (form.newPassword.length < 8) nextErrors.newPassword = 'Kata sandi baru harus berisi minimal 8 karakter.';
    if (form.newPassword && form.newPassword === form.currentPassword) nextErrors.newPassword = 'Gunakan kata sandi baru yang berbeda.';
    if (form.confirmation !== form.newPassword) nextErrors.confirmation = 'Konfirmasi belum sama dengan kata sandi baru.';

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      setFeedback('');
      return;
    }

    setForm(emptyForm);
    setFeedback('Isian valid. Kata sandi tidak diubah atau dikirim pada mode pratinjau.');
  };

  return (
    <section id="ubah-password" aria-labelledby="password-change-title" className="scroll-mt-6 rounded-2xl border border-landing-border bg-white p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-landing-paper text-landing-brand">
          <KeyRound className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-semibold text-landing-brand">Keamanan akun</p>
          <h2 id="password-change-title" className="mt-1 text-lg font-bold text-landing-ink">Ubah kata sandi</h2>
          <p className="mt-1 text-sm leading-6 text-landing-muted">Gunakan kata sandi baru yang berbeda dan mudah Anda ingat.</p>
          <p className="mt-2 text-xs leading-5 text-landing-muted">Pratinjau hanya memeriksa isian dan aturan format. Kecocokan kata sandi saat ini memerlukan layanan akun.</p>
        </div>
      </div>

      <form className="mt-4 space-y-3" onSubmit={handleSubmit} noValidate>
        {Object.keys(errors).some((field) => errors[field]) && (
          <Alert variant="error" message="Periksa kembali isian yang ditandai." />
        )}

        <PasswordInput
          id="current-account-password"
          name="currentPassword"
          label="Kata sandi saat ini"
          showLabel
          showIcon={false}
          value={form.currentPassword}
          onChange={updateField('currentPassword')}
          autoComplete="current-password"
          error={errors.currentPassword}
          className="rounded-lg bg-white"
        />

        <PasswordInput
          id="new-account-password"
          name="newPassword"
          label="Kata sandi baru"
          showLabel
          showIcon={false}
          value={form.newPassword}
          onChange={updateField('newPassword')}
          autoComplete="new-password"
          error={errors.newPassword}
          className="rounded-lg bg-white"
        />

        <ul className="space-y-1 text-xs text-landing-muted" aria-label="Syarat kata sandi baru">
          <li className="flex items-center gap-2">
            {meetsLength ? <Check className="h-3.5 w-3.5 text-success-foreground" aria-hidden="true" /> : <Circle className="h-3.5 w-3.5 text-landing-muted" aria-hidden="true" />}
            Minimal 8 karakter
          </li>
          <li className="flex items-center gap-2">
            {matches ? <Check className="h-3.5 w-3.5 text-success-foreground" aria-hidden="true" /> : <Circle className="h-3.5 w-3.5 text-landing-muted" aria-hidden="true" />}
            Konfirmasi sama dengan kata sandi baru
          </li>
        </ul>

        <PasswordInput
          id="confirm-account-password"
          name="confirmation"
          label="Ulangi kata sandi baru"
          showLabel
          showIcon={false}
          value={form.confirmation}
          onChange={updateField('confirmation')}
          autoComplete="new-password"
          error={errors.confirmation}
          className="rounded-lg bg-white"
        />

        <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto">
          Periksa permintaan perubahan
        </Button>
        {feedback && <Alert variant="info" role="status" className="text-ink-super-admin" message={feedback} />}
      </form>

      <p className="mt-4 border-t border-landing-border pt-3 text-xs leading-5 text-landing-muted">
        Kata sandi hanya diperiksa di halaman ini. Layanan akun belum menerima atau menyimpan perubahan.
      </p>
    </section>
  );
}
