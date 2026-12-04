import { useState } from 'react';
import { AtSign, CheckCircle2, Circle, MailCheck } from 'lucide-react';
import { Alert, Button, Input } from '@/components/ui';

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export default function EmailUpdateCard({ currentEmail }) {
  const [newEmail, setNewEmail] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [errors, setErrors] = useState({});
  const [validatedEmail, setValidatedEmail] = useState('');

  const handleChange = (setter) => (event) => {
    setter(event.target.value);
    setErrors({});
    setValidatedEmail('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const normalizedEmail = newEmail.trim().toLowerCase();
    const normalizedCurrentEmail = currentEmail.trim().toLowerCase();
    const nextErrors = {};

    if (!isValidEmail(normalizedEmail)) nextErrors.newEmail = 'Masukkan alamat email dengan format yang benar.';
    else if (normalizedEmail === normalizedCurrentEmail) nextErrors.newEmail = 'Gunakan alamat email yang berbeda dari email saat ini.';

    if (confirmation.trim().toLowerCase() !== normalizedEmail) nextErrors.confirmation = 'Kedua alamat email belum cocok.';

    setErrors(nextErrors);
    setValidatedEmail(Object.keys(nextErrors).length ? '' : normalizedEmail);
  };

  return (
    <section id="ubah-email" aria-labelledby="email-update-title" className="scroll-mt-6 rounded-2xl border border-landing-border bg-white p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-landing-paper text-landing-brand">
          <AtSign className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-semibold text-landing-brand">Perubahan alamat masuk</p>
          <h2 id="email-update-title" className="mt-1 text-lg font-bold text-landing-ink">Ubah email</h2>
          <p className="mt-1 text-sm leading-6 text-landing-muted">Periksa format dan kecocokan alamat sebelum proses verifikasi.</p>
          <p className="mt-2 text-xs leading-5 text-landing-muted">Pemeriksaan alamat terpakai dan kepemilikan email memerlukan layanan akun.</p>
        </div>
      </div>

      <div className="mt-4 rounded-lg bg-landing-paper p-3">
        <p className="text-xs text-landing-muted">Email saat ini</p>
        <p className="mt-1 break-words text-sm font-semibold text-landing-ink">{currentEmail || 'Belum tersedia'}</p>
        <p className="mt-1 text-xs text-landing-muted">Status verifikasi belum tersedia pada pratinjau.</p>
      </div>

      <form className="mt-4 space-y-3" onSubmit={handleSubmit} noValidate>
        {Object.keys(errors).some((field) => errors[field]) && (
          <Alert variant="error" message="Periksa kembali alamat email yang ditandai." />
        )}

        <Input
          id="new-account-email"
          label="Email baru"
          type="email"
          inputMode="email"
          autoComplete="email"
          variant="portal"
          placeholder="nama@email.com"
          value={newEmail}
          onChange={handleChange(setNewEmail)}
          error={errors.newEmail}
          help={errors.newEmail ? undefined : 'Gunakan email yang dapat Anda buka.'}
        />

        <Input
          id="confirm-account-email"
          label="Ulangi email baru"
          type="email"
          inputMode="email"
          autoComplete="off"
          variant="portal"
          placeholder="Ketik ulang alamat email"
          value={confirmation}
          onChange={handleChange(setConfirmation)}
          error={errors.confirmation}
        />

        <Button type="submit" variant="outline-primary" size="lg" className="w-full sm:w-auto">
          <MailCheck className="h-4 w-4" aria-hidden="true" /> Periksa email baru
        </Button>
      </form>

      {validatedEmail ? (
        <div role="status" className="mt-4 rounded-xl border border-info-border bg-info-surface p-3">
          <p className="flex items-start gap-2 text-sm font-semibold text-info-foreground">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> Format email valid dan kedua isian cocok.
          </p>
          <p className="mt-2 break-words text-xs leading-5 text-ink-super-admin">{validatedEmail} belum menjadi email masuk. Kode verifikasi belum dikirim karena layanan akun belum terhubung.</p>
        </div>
      ) : (
        <ol className="mt-4 space-y-2 border-t border-landing-border pt-4">
          <li className="flex items-start gap-2 text-xs leading-5 text-landing-ink">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-landing-brand" aria-hidden="true" />
            Periksa format dan kecocokan alamat email di halaman ini.
          </li>
          <li className="flex items-start gap-2 text-xs leading-5 text-landing-muted">
            <Circle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            Kirim dan masukkan kode verifikasi setelah layanan email tersedia.
          </li>
          <li className="flex items-start gap-2 text-xs leading-5 text-landing-muted">
            <Circle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            Ganti email masuk setelah kode berhasil dikonfirmasi.
          </li>
        </ol>
      )}
    </section>
  );
}
