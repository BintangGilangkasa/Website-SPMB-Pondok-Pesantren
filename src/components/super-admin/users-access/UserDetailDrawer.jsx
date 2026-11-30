import { Badge, Button, Drawer } from '@/components/ui';

export default function UserDetailDrawer({ isOpen, onClose, user, onStatusChange }) {
  if (!user) return null;

  const isActive = user.status === 'AKTIF';

  return (
    <Drawer isOpen={isOpen} onClose={onClose} title={user.name} subtitle={`ID Pengguna: ${user.id}`}>
      <div className="space-y-3 rounded-xl border border-border-super-admin bg-surface-super-admin p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[10px] font-bold uppercase text-muted-super-admin">Status akun</span>
          <Badge variant={isActive ? 'AKTIF' : 'danger'}>{isActive ? 'Aktif' : 'Nonaktif'}</Badge>
        </div>
        <div className="grid grid-cols-2 gap-2 border-t border-border-super-admin pt-2 text-xs">
          <div><span className="block text-[10px] text-muted-super-admin">Email</span><span className="font-semibold text-ink-super-admin">{user.email}</span></div>
          <div><span className="block text-[10px] text-muted-super-admin">Tenant</span><span className="font-semibold text-primary-super-admin">{user.tenant || '—'}</span></div>
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="border-b border-border-super-admin pb-1 text-xs font-bold uppercase tracking-wider text-ink-super-admin">Hak akses</h4>
        <dl className="space-y-2 text-xs">
          <div className="flex justify-between gap-4 border-b border-border-super-admin py-1"><dt className="text-muted-super-admin">Peran</dt><dd className="text-right font-bold text-ink-super-admin">{user.role}</dd></div>
          <div className="flex justify-between gap-4 border-b border-border-super-admin py-1"><dt className="text-muted-super-admin">Waktu terdaftar</dt><dd className="text-right font-medium text-ink-super-admin">{user.joinedAt}</dd></div>
          <div className="flex justify-between gap-4 border-b border-border-super-admin py-1"><dt className="text-muted-super-admin">Aktivitas terakhir</dt><dd className="text-right font-medium text-ink-super-admin">{user.lastLogin}</dd></div>
        </dl>
      </div>

      <div className="space-y-2 rounded-xl border border-border-super-admin p-3">
        <h4 className="text-xs font-bold text-ink-super-admin">Status profil</h4>
        <p className="text-[11px] leading-relaxed text-muted-super-admin">Perubahan hanya memperbarui status simulasi di browser ini; layanan autentikasi belum tersambung ke akun admin.</p>
        <Button variant={isActive ? 'danger' : 'primary'} size="sm" onClick={() => onStatusChange?.(user.id, isActive ? 'NONAKTIF' : 'AKTIF')} className="min-h-10 w-full">
          {isActive ? 'Nonaktifkan profil' : 'Aktifkan profil'}
        </Button>
      </div>

      <div className="space-y-1 rounded-xl border border-warning-border bg-surface-super-admin p-3 text-[11px] leading-relaxed text-warning-foreground">
        <p className="font-bold">Batasan hak akses</p>
        <p>Akun global dan peran tenant dikelola terpisah. Otorisasi nyata wajib diperiksa oleh server.</p>
      </div>
    </Drawer>
  );
}
