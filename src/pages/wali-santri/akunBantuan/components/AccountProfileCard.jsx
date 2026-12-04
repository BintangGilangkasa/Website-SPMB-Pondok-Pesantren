import { useState } from 'react';
import { Building2, Mail, Phone, UserRound } from 'lucide-react';
import { Alert, Badge, Button, Input } from '@/components/ui';

function isValidPhone(value) {
  if (!value.trim()) return true;
  if (!/^\+?[\d\s().-]+$/.test(value.trim())) return false;
  const digitCount = value.replace(/\D/g, '').length;
  return digitCount >= 8 && digitCount <= 15;
}

export default function AccountProfileCard({ user, institutionName }) {
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || user?.phoneNumber || '');
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState('');
  const isDemo = Boolean(user?.isDemo);
  const email = user?.email || '';

  const updateField = (setter, field) => (event) => {
    setter(event.target.value);
    setErrors((current) => ({ ...current, [field]: '' }));
    setFeedback('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};

    if (name.trim().length < 2) nextErrors.name = 'Masukkan nama wali minimal 2 karakter.';
    if (!isValidPhone(phone)) nextErrors.phone = 'Gunakan 8 sampai 15 digit. Tanda +, spasi, kurung, dan tanda hubung boleh digunakan.';

    setErrors(nextErrors);
    setFeedback('');
    if (Object.keys(nextErrors).length) return;

    setName(name.trim());
    setPhone(phone.trim());
    const phoneStatus = phone.trim()
      ? 'Format nomor lolos pemeriksaan awal; status verifikasinya belum tersedia.'
      : 'Nomor telepon belum ditambahkan.';
    setFeedback(`Data profil diperbarui pada pratinjau ini. ${phoneStatus} Perubahan belum disimpan ke akun.`);
  };

  return (
    <section id="profil-akun" aria-labelledby="account-profile-title" className="scroll-mt-6 rounded-2xl border border-landing-border bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-landing-brand">Profil akun</p>
          <h2 id="account-profile-title" className="mt-1 text-lg font-bold text-landing-ink">Informasi wali santri</h2>
        </div>
        <Badge variant={isDemo ? 'info' : 'success'} size="md">
          {isDemo ? 'Data simulasi' : 'Sesi aktif'}
        </Badge>
      </div>

      <dl className="mt-4 grid gap-2 sm:grid-cols-2">
        <div className="flex min-w-0 items-start gap-3 rounded-xl bg-landing-paper p-3">
          <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-landing-brand" aria-hidden="true" />
          <div className="min-w-0">
            <dt className="text-xs text-landing-muted">Pesantren</dt>
            <dd className="mt-1 break-words text-sm font-semibold text-landing-ink">{institutionName || 'Belum tersedia'}</dd>
          </div>
        </div>
        <div className="flex min-w-0 items-start gap-3 rounded-xl bg-landing-paper p-3">
          <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-landing-brand" aria-hidden="true" />
          <div className="min-w-0">
            <dt className="text-xs text-landing-muted">Akses</dt>
            <dd className="mt-1 text-sm font-semibold text-landing-ink">Wali santri</dd>
          </div>
        </div>
      </dl>

      <form className="mt-5 space-y-4 border-t border-landing-border pt-4" onSubmit={handleSubmit} noValidate>
        {Object.keys(errors).some((field) => errors[field]) && (
          <Alert variant="error" message="Periksa kembali isian yang ditandai." />
        )}

        <Input
          id="account-name"
          name="name"
          label="Nama wali"
          type="text"
          autoComplete="name"
          variant="portal"
          value={name}
          onChange={updateField(setName, 'name')}
          error={errors.name}
          help={errors.name ? undefined : 'Nama ditampilkan pada informasi akun wali.'}
        />

        <Input
          id="account-email"
          label="Email masuk"
          type="email"
          variant="portal"
          leftIcon={Mail}
          value={email}
          readOnly
          help="Gunakan bagian Ubah email untuk memeriksa alamat pengganti."
          className="cursor-default bg-landing-paper"
        />

        <Input
          id="account-phone"
          name="phone"
          label="Nomor telepon / WhatsApp"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          variant="portal"
          leftIcon={Phone}
          placeholder="Contoh: 0812 3456 7890"
          value={phone}
          onChange={updateField(setPhone, 'phone')}
          error={errors.phone}
          help={errors.phone ? undefined : 'Nomor boleh dikosongkan. Format akan diperiksa saat disimpan ke pratinjau.'}
        />

        <div className="flex flex-col gap-3 border-t border-landing-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-landing-muted">Status verifikasi nomor belum tersedia pada pratinjau.</p>
          <Button type="submit" variant="primary" size="lg">
            Perbarui data di pratinjau
          </Button>
        </div>
        {feedback && <Alert variant="info" role="status" className="text-ink-super-admin" message={feedback} />}
      </form>
    </section>
  );
}
