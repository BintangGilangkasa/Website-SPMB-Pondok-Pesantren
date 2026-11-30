import { DonutChart } from '@/components/ui';
import { mockDashboardData } from '../../../data/mockSuperAdminData';

export default function TenantStatusWidget({ breakdown, onViewTenants }) {
  const sourceBreakdown = breakdown || mockDashboardData?.tenantStatusBreakdown;

  const chartData = [
    { name: 'Aktif', value: sourceBreakdown?.aktif?.count || 0, color: 'var(--color-primary-super-admin)' },
    { name: 'Belum aktif', value: sourceBreakdown?.belumAktif?.count || 0, color: 'var(--color-secondary-super-admin)' },
    { name: 'Ditangguhkan', value: sourceBreakdown?.tertangguhkan?.count || 0, color: 'var(--color-warning)' },
  ];

  const totalTenants = chartData.reduce((total, item) => total + item.value, 0);

  return (
    <section
      className="flex h-full flex-col justify-between rounded-2xl border border-border-super-admin bg-surface-super-admin p-5 shadow-xs sm:p-6"
      aria-labelledby="tenant-status-title"
    >
      <div className="mb-2 flex items-center justify-between gap-3">
        <div>
          <h3 id="tenant-status-title" className="text-base font-semibold text-ink-super-admin">
            Status tenant
          </h3>
          <p className="mt-1 text-xs text-muted-super-admin">
            Status operasional seluruh institusi ({totalTenants} tenant)
          </p>
        </div>
        {onViewTenants && (
          <button
            type="button"
            onClick={onViewTenants}
            className="min-h-11 shrink-0 rounded-md border border-border-super-admin bg-surface-super-admin px-3 text-[11px] font-semibold text-ink-super-admin transition-colors hover:bg-surface-accent-super-admin focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-super-admin"
          >
            Lihat ringkasan
          </button>
        )}
      </div>

      {/* Donut Chart */}
      <div>
        <DonutChart data={chartData} />
      </div>

      <p className="mt-2 rounded-lg border border-info-border bg-info-surface p-3 text-xs leading-relaxed text-info-foreground">
        Tenant aktif dapat membuka offering penerimaan SPMB sesuai aturan rentang waktu.
      </p>
    </section>
  );
}