import { Badge, Drawer, Select } from '@/components/ui';

const statusLabel = {
  AKTIF: 'Aktif',
  BELUM_AKTIF: 'Belum aktif',
  TERTANGGUHKAN: 'Ditangguhkan',
};

export default function TenantDetailDrawer({ isOpen, onClose, tenant, onStatusChange }) {
  if (!tenant) return null;

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title={tenant.name} subtitle={`Kode Tenant: ${tenant.code}`}>
      <div className="space-y-3 rounded-xl border border-border-super-admin bg-surface-super-admin p-4">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase text-muted-super-admin">Status institusi</span>
          <Badge variant={tenant.status}>{statusLabel[tenant.status] || tenant.status}</Badge>
        </div>
        <div className="grid grid-cols-2 gap-2 border-t border-border-super-admin pt-2 text-xs">
          <div>
            <span className="block text-[10px] text-muted-super-admin">URL portal</span>
            <span className="font-mono font-semibold text-primary-super-admin">/{tenant.slug}</span>
          </div>
          <div>
            <span className="block text-[10px] text-muted-super-admin">Zona waktu</span>
            <span className="font-semibold text-ink-super-admin">{tenant.default_timezone}</span>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <label htmlFor="tenant-detail-status" className="block text-xs font-semibold text-ink-super-admin">Ubah status tenant</label>
        <Select
          id="tenant-detail-status"
          value={tenant.status}
          onChange={(event) => onStatusChange?.(tenant.id, event.target.value)}
          className="w-full rounded-lg border border-border-super-admin bg-surface-super-admin px-3 py-2 text-sm text-ink-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin"
        >
          <option value="AKTIF">Aktif</option>
          <option value="BELUM_AKTIF">Belum aktif</option>
          <option value="TERTANGGUHKAN">Ditangguhkan</option>
        </Select>
        <p className="text-[11px] leading-relaxed text-muted-super-admin">Setiap perubahan status ditambahkan ke histori tenant.</p>
      </div>

      <section className="space-y-3" aria-labelledby="tenant-contact-title">
        <h4 id="tenant-contact-title" className="border-b border-border-super-admin pb-1 text-xs font-bold uppercase tracking-wider text-ink-super-admin">Kontak &amp; admin awal</h4>
        <dl className="space-y-2 text-xs">
          <div className="flex justify-between gap-4 border-b border-border-super-admin py-1"><dt className="text-muted-super-admin">Email kontak resmi</dt><dd className="text-right font-semibold text-ink-super-admin">{tenant.contact_email}</dd></div>
          <div className="flex justify-between gap-4 border-b border-border-super-admin py-1"><dt className="text-muted-super-admin">Admin awal</dt><dd className="text-right font-semibold text-ink-super-admin">{tenant.admin_awal_name || 'Belum ditentukan'}</dd></div>
          <div className="flex justify-between gap-4 border-b border-border-super-admin py-1"><dt className="text-muted-super-admin">Email admin awal</dt><dd className="text-right font-semibold text-ink-super-admin">{tenant.admin_awal_email || '-'}</dd></div>
        </dl>
      </section>

      <section className="space-y-3 pt-2" aria-labelledby="tenant-history-title">
        <h4 id="tenant-history-title" className="border-b border-border-super-admin pb-1 text-xs font-bold uppercase tracking-wider text-ink-super-admin">Histori perubahan status</h4>
        <div className="space-y-3">
          {tenant.audit_history?.length ? tenant.audit_history.map((log, index) => (
            <article key={`${log.date}-${index}`} className="space-y-1 rounded-xl border border-border-super-admin bg-surface-super-admin p-3 text-xs">
              <div className="flex items-center justify-between gap-3 text-[10px] text-muted-super-admin"><span>{log.date}</span><span className="font-semibold text-ink-super-admin">Oleh: {log.by}</span></div>
              <p className="font-bold text-ink-super-admin">Status diubah ke <span className="text-primary-super-admin">{statusLabel[log.action] || log.action}</span></p>
              <p className="text-[11px] text-muted-super-admin">{log.reason}</p>
            </article>
          )) : <p className="text-[11px] text-muted-super-admin">Belum ada riwayat perubahan status.</p>}
        </div>
      </section>

      <p className="rounded-xl border border-warning-border bg-surface-super-admin p-3 text-[11px] leading-relaxed text-warning-foreground">
        Pembuatan tenant tidak otomatis menerbitkan website publik atau menghapus transaksi. Integrasi publik masih memerlukan API tenant.
      </p>
    </Drawer>
  );
}
