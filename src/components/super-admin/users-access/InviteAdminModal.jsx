import { useState } from 'react';
import { Input, ModalConfirm, Select } from '@/components/ui';

function getDefaultTenantId(tenants) {
  return tenants.find((tenant) => tenant.status === 'AKTIF')?.id || tenants[0]?.id || '';
}

export default function InviteAdminModal({ isOpen, onClose, onInviteSuccess, existingUsers = [], tenants = [] }) {
  const [formData, setFormData] = useState({ name: '', email: '', tenantId: getDefaultTenantId(tenants), role: 'Admin Utama Pesantren' });
  const [error, setError] = useState('');
  const [errorField, setErrorField] = useState('');

  const handleClose = () => {
    setError('');
    setErrorField('');
    onClose();
  };

  const handleConfirm = () => {
    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    if (!name) { setError('Nama profil wajib diisi.'); setErrorField('name'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Masukkan alamat email yang valid.'); setErrorField('email'); return; }
    if (existingUsers.some((user) => user.email.toLowerCase() === email)) { setError('Email tersebut sudah memiliki profil.'); setErrorField('email'); return; }
    if (formData.role === 'Admin Utama Pesantren' && !formData.tenantId) { setError('Pilih tenant untuk profil Admin Utama Pesantren.'); setErrorField('tenant'); return; }

    const tenant = tenants.find((item) => item.id === formData.tenantId);
    const saved = onInviteSuccess({
      name,
      email,
      role: formData.role,
      tenantId: formData.role === 'Admin Utama Pesantren' ? formData.tenantId : null,
      tenant: formData.role === 'Admin Utama Pesantren' ? tenant?.name || '—' : '—',
    });
    if (!saved) { setError('Profil tidak tersimpan di browser ini.'); return; }

    setFormData({ name: '', email: '', tenantId: getDefaultTenantId(tenants), role: 'Admin Utama Pesantren' });
    setError('');
    setErrorField('');
    handleClose();
  };

  return (
    <ModalConfirm
      isOpen={isOpen}
      onClose={handleClose}
      onConfirm={handleConfirm}
      title="Tambah profil admin"
      description="Tambahkan profil ke daftar pengguna dan tetapkan tenant serta perannya."
      confirmText="Tambah profil"
      cancelText="Batal"
      variant="primary"
    >
      <div className="space-y-3.5 pt-2 text-left">
        <Input label="Nama profil" name="profile-name" placeholder="Nama lengkap admin" value={formData.name} onChange={(event) => { setFormData((current) => ({ ...current, name: event.target.value })); if (errorField === 'name') { setError(''); setErrorField(''); } }} error={errorField === 'name' ? error : ''} required />
        <Input label="Email admin" name="profile-email" type="email" placeholder="admin@pesantren.id" value={formData.email} onChange={(event) => { setFormData((current) => ({ ...current, email: event.target.value })); if (errorField === 'email') { setError(''); setErrorField(''); } }} error={errorField === 'email' ? error : ''} required />
        <div className="space-y-1">
          <label htmlFor="profile-tenant" className="text-xs font-bold text-ink-super-admin">Institusi / tenant</label>
          <Select id="profile-tenant" variant="unstyled" value={formData.tenantId} onChange={(event) => { setFormData((current) => ({ ...current, tenantId: event.target.value })); if (errorField === 'tenant') { setError(''); setErrorField(''); } }} className="w-full rounded-lg border border-border-super-admin bg-surface-super-admin px-3 py-2 text-xs font-semibold text-ink-super-admin focus:outline-none focus:ring-1 focus:ring-primary-super-admin">
            <option value="">Pilih tenant</option>
            {tenants.map((tenant) => <option key={tenant.id} value={tenant.id}>{tenant.name}</option>)}
          </Select>
          {errorField === 'tenant' && <p className="text-xs text-error-foreground" role="alert">{error}</p>}
        </div>
        <div className="space-y-1">
          <label htmlFor="profile-role" className="text-xs font-bold text-ink-super-admin">Peran</label>
          <Select id="profile-role" variant="unstyled" value={formData.role} onChange={(event) => setFormData((current) => ({ ...current, role: event.target.value, tenantId: event.target.value === 'Admin Utama Pesantren' ? current.tenantId || getDefaultTenantId(tenants) : '' }))} className="w-full rounded-lg border border-border-super-admin bg-surface-super-admin px-3 py-2 text-xs font-semibold text-ink-super-admin focus:outline-none focus:ring-1 focus:ring-primary-super-admin">
            <option value="Admin Utama Pesantren">Admin Utama Pesantren</option>
            <option value="Operator Platform">Operator Platform</option>
            <option value="Pengawas Transaksi">Pengawas Transaksi</option>
          </Select>
        </div>
        {error && errorField !== 'name' && errorField !== 'email' && errorField !== 'tenant' && <p className="text-xs text-error-foreground" role="alert">{error}</p>}
        <p className="text-[11px] leading-relaxed text-muted-super-admin">Profil ini hanya dicatat di browser lokal dan belum menerima kredensial login.</p>
      </div>
    </ModalConfirm>
  );
}
