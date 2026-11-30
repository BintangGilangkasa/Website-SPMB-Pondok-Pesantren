import { useMemo, useState } from 'react';
import { ArrowLeft, Building2, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, PageHeader, Select } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import {
  createTenantRecord,
  getSuperAdminTenants,
  getSuperAdminUsers,
  saveSuperAdminTenants,
  saveSuperAdminUsers,
} from '@/services/superAdminDataService';

const initialForm = {
  name: '',
  slug: '',
  contact_email: '',
  default_timezone: 'Asia/Jakarta',
  status: 'BELUM_AKTIF',
  admin_awal_name: '',
  admin_awal_email: '',
};

function slugify(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function TambahTenant() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [isSlugEdited, setIsSlugEdited] = useState(false);
  const [error, setError] = useState('');

  const normalizedSlug = useMemo(() => slugify(form.slug), [form.slug]);

  const setField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
      ...(field === 'name' && !isSlugEdited ? { slug: slugify(value) } : {}),
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    const tenants = getSuperAdminTenants();
    const users = getSuperAdminUsers();
    const normalizedName = form.name.trim().toLowerCase();
    const normalizedContact = form.contact_email.trim().toLowerCase();
    const normalizedAdminEmail = form.admin_awal_email.trim().toLowerCase();
    if (!form.name.trim() || !normalizedSlug || !normalizedContact || !form.admin_awal_name.trim() || !normalizedAdminEmail) {
      setError('Lengkapi seluruh data institusi dan admin awal.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedContact) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedAdminEmail)) {
      setError('Masukkan alamat email yang valid.');
      return;
    }
    if (tenants.some((tenant) => tenant.name.trim().toLowerCase() === normalizedName)) {
      setError('Nama institusi tersebut sudah terdaftar.');
      return;
    }
    if (tenants.some((tenant) => tenant.slug.toLowerCase() === normalizedSlug)) {
      setError('Alamat portal tersebut sudah digunakan.');
      return;
    }
    if (users.some((account) => account.email.toLowerCase() === normalizedAdminEmail)) {
      setError('Email admin awal sudah memiliki profil. Gunakan email lain atau kelola profilnya dari menu Pengguna.');
      return;
    }

    const tenant = createTenantRecord({ ...form, slug: normalizedSlug }, user?.name || 'Super Admin TKI');
    if (!tenant) {
      setError('Tenant tidak dapat disimpan di browser ini. Periksa ruang penyimpanan lalu coba lagi.');
      return;
    }

    const sequence = users.reduce((highest, account) => {
      const match = account.id.match(/(\d+)$/);
      return Math.max(highest, match ? Number(match[1]) : 0);
    }, 0) + 1;
    const initialAdmin = {
      id: `USR-${String(sequence).padStart(3, '0')}`,
      name: form.admin_awal_name.trim(),
      email: normalizedAdminEmail,
      role: 'Admin Utama Pesantren',
      tenantId: tenant.id,
      tenant: tenant.name,
      status: 'NONAKTIF',
      avatarBg: 'bg-surface-accent-super-admin',
      avatarColor: 'text-primary-super-admin',
      joinedAt: tenant.audit_history[0].date,
      lastLogin: 'Belum pernah',
    };
    if (!saveSuperAdminUsers([initialAdmin, ...users])) {
      saveSuperAdminTenants(tenants);
      setError('Data profil admin tidak tersimpan. Tenant baru dibatalkan; coba lagi setelah memeriksa penyimpanan browser.');
      return;
    }

    navigate('/super-admin/tenant', { replace: true, state: { createdTenant: tenant.name } });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-12 font-sans text-ink-super-admin">
      <PageHeader role="SUPER ADMIN TKI / SA-02" title="Tambah tenant" description="Daftarkan institusi dan profil admin awal untuk pengelolaan tenant." />
      <Button variant="ghost" size="sm" onClick={() => navigate('/super-admin/tenant')} className="min-h-10 px-2 text-muted-super-admin"><ArrowLeft className="h-4 w-4" />Kembali ke daftar tenant</Button>

      <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-border-super-admin bg-surface-super-admin p-5 shadow-xs sm:p-7">
        {error && <p role="alert" className="rounded-lg border border-error-border bg-error-surface px-4 py-3 text-sm text-error-foreground">{error}</p>}

        <section className="space-y-4" aria-labelledby="institution-info-title">
          <div className="flex items-center gap-3 border-b border-border-super-admin pb-3"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-info-surface text-primary-super-admin"><Building2 className="h-4 w-4" /></span><div><h2 id="institution-info-title" className="text-sm font-bold text-ink-super-admin">Informasi institusi</h2><p className="mt-0.5 text-xs text-muted-super-admin">Data ini tampil di daftar tenant platform.</p></div></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Nama institusi" name="tenant-name" required value={form.name} onChange={(event) => setField('name', event.target.value)} placeholder="Contoh: Pesantren Al-Hikmah" />
            <Input label="Alamat portal" name="tenant-slug" required value={form.slug} onChange={(event) => { setIsSlugEdited(true); setField('slug', event.target.value); }} placeholder="pesantren-al-hikmah" />
            <Input label="Email kontak resmi" name="tenant-contact" type="email" required value={form.contact_email} onChange={(event) => setField('contact_email', event.target.value)} placeholder="kontak@pesantren.id" />
            <div className="space-y-1.5"><label htmlFor="tenant-timezone" className="text-xs font-semibold text-ink-super-admin">Zona waktu</label><Select id="tenant-timezone" value={form.default_timezone} onChange={(event) => setField('default_timezone', event.target.value)} className="w-full rounded-lg border border-border-super-admin bg-surface-super-admin px-3 py-2.5 text-sm text-ink-super-admin"><option value="Asia/Jakarta">Asia/Jakarta (WIB)</option><option value="Asia/Makassar">Asia/Makassar (WITA)</option><option value="Asia/Jayapura">Asia/Jayapura (WIT)</option></Select></div>
            <div className="space-y-1.5 sm:col-span-2"><label htmlFor="tenant-status" className="text-xs font-semibold text-ink-super-admin">Status awal tenant</label><Select id="tenant-status" value={form.status} onChange={(event) => setField('status', event.target.value)} className="w-full rounded-lg border border-border-super-admin bg-surface-super-admin px-3 py-2.5 text-sm text-ink-super-admin sm:max-w-sm"><option value="BELUM_AKTIF">Belum aktif</option><option value="AKTIF">Aktif</option><option value="TERTANGGUHKAN">Ditangguhkan</option></Select></div>
          </div>
        </section>

        <section className="space-y-4" aria-labelledby="initial-admin-title">
          <div className="border-b border-border-super-admin pb-3"><h2 id="initial-admin-title" className="text-sm font-bold text-ink-super-admin">Admin awal</h2><p className="mt-0.5 text-xs leading-relaxed text-muted-super-admin">Profil akan ditambahkan ke Pengguna &amp; Hak Akses dalam status nonaktif. Pembuatan tenant belum mengirim undangan atau membuat kata sandi.</p></div>
          <div className="grid gap-4 sm:grid-cols-2"><Input label="Nama admin awal" name="tenant-admin-name" required value={form.admin_awal_name} onChange={(event) => setField('admin_awal_name', event.target.value)} placeholder="Nama lengkap admin" /><Input label="Email admin awal" name="tenant-admin-email" type="email" required value={form.admin_awal_email} onChange={(event) => setField('admin_awal_email', event.target.value)} placeholder="admin@pesantren.id" /></div>
        </section>

        <div className="flex flex-col-reverse gap-3 border-t border-border-super-admin pt-5 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => navigate('/super-admin/tenant')} className="min-h-11 px-5">Batal</Button>
          <Button type="submit" variant="primary" className="min-h-11 px-5"><Save className="h-4 w-4" />Simpan tenant</Button>
        </div>
        <p className="text-[11px] leading-relaxed text-muted-super-admin">Data simulasi disimpan di browser ini. Halaman publik dan portal Admin Institusi memerlukan backend tenant untuk ikut tersambung.</p>
      </form>
    </div>
  );
}
