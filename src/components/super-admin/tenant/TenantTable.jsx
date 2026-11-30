import { Badge, Button } from '@/components/ui';

const statusLabel = {
  AKTIF: 'Aktif',
  BELUM_AKTIF: 'Belum aktif',
  TERTANGGUHKAN: 'Ditangguhkan',
};

export default function TenantTable({ tenantList, onOpenDetail }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border-super-admin bg-surface-super-admin shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full whitespace-nowrap text-left font-sans text-xs">
          <thead>
            <tr className="border-b border-border-super-admin bg-surface-super-admin text-[10px] font-bold uppercase tracking-wider text-muted-super-admin">
              <th className="px-5 py-3.5">Nama pesantren</th><th className="px-5 py-3.5">Alamat portal</th><th className="px-5 py-3.5">Status</th><th className="px-5 py-3.5">Zona waktu</th><th className="px-5 py-3.5 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-super-admin">
            {tenantList.length ? tenantList.map((tenant) => (
              <tr key={tenant.id} className="transition-colors hover:bg-surface-muted-super-admin">
                <td className="px-5 py-3.5"><p className="text-xs font-semibold text-ink-super-admin">{tenant.name}</p><p className="font-mono text-[10px] text-muted-super-admin">{tenant.code}</p></td>
                <td className="px-5 py-3.5 font-mono text-primary-super-admin">/{tenant.slug}</td>
                <td className="px-5 py-3.5"><Badge variant={tenant.status}>{statusLabel[tenant.status] || tenant.status}</Badge></td>
                <td className="px-5 py-3.5 text-muted-super-admin">{tenant.default_timezone}</td>
                <td className="px-5 py-3.5 text-center"><Button variant="outline" size="sm" onClick={() => onOpenDetail(tenant)} className="border-border-super-admin bg-surface-super-admin px-4 py-1 text-[11px]">Detail</Button></td>
              </tr>
            )) : (
              <tr><td colSpan="5" className="py-10 text-center text-xs text-muted-super-admin">Tidak ada institusi yang sesuai dengan pencarian atau filter.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
