import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Building2, Calendar, Lock } from 'lucide-react';
import { Badge, Button, PageHeader, SearchInput, Select, ToggleGroup } from '@/components/ui';
import { MetricCard, MonitoringConditionsWidget, PaymentMethodChart, PaymentStatusPieChart, TransactionListDrawer, TransactionTrendChart } from '@/components/super-admin';
import { initialTransactionsData } from '@/data/transactionsData';
import { getSuperAdminTenants } from '@/services/superAdminDataService';

const statusCards = [
  { status: 'ALL', title: 'TOTAL INVOICE', description: 'Invoice yang cocok dengan filter' },
  { status: 'PAID', title: 'INVOICE LUNAS', description: 'Status invoice PAID' },
  { status: 'PENDING', title: 'MENUNGGU KONFIRMASI', description: 'Status invoice PENDING' },
  { status: 'UNPAID', title: 'BELUM LUNAS', description: 'Status invoice UNPAID' },
];

const TIME_RANGES = [
  { id: '7-hari', label: '7 Hari' },
  { id: '30-hari', label: '30 Hari' },
  { id: 'mingguan', label: 'Mingguan' },
  { id: 'bulanan', label: 'Bulanan' },
];

const rangeLabel = { '7-hari': '7 hari', '30-hari': '30 hari', mingguan: 'mingguan', bulanan: 'bulanan' };

export default function TransactionsMonitoring() {
  const navigate = useNavigate();
  const [tenants] = useState(getSuperAdminTenants);
  const [timeFilterType, setTimeFilterType] = useState('7-hari');
  const [selectedTenant, setSelectedTenant] = useState('all');
  const [appliedTenant, setAppliedTenant] = useState('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [appliedStatus, setAppliedStatus] = useState('ALL');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const tenantForFilter = tenants.find((tenant) => tenant.id === appliedTenant);

  const activeTrendData = useMemo(() => {
    if (timeFilterType === 'mingguan' || timeFilterType === '30-hari') return initialTransactionsData.trends.mingguan;
    if (timeFilterType === 'bulanan') return initialTransactionsData.trends.bulanan;
    return initialTransactionsData.trends.harian;
  }, [timeFilterType]);

  const filteredTransactions = useMemo(() => {
    const query = appliedSearch.trim().toLowerCase();
    return initialTransactionsData.transactions.filter((transaction) => {
      const matchesSearch = !query
        || transaction.id.toLowerCase().includes(query)
        || transaction.ref_no.toLowerCase().includes(query)
        || transaction.tenant_name.toLowerCase().includes(query);
      const matchesTenant = appliedTenant === 'all' || transaction.tenant_name === tenantForFilter?.name;
      const matchesStatus = appliedStatus === 'ALL' || transaction.status === appliedStatus;
      return matchesSearch && matchesTenant && matchesStatus;
    });
  }, [appliedSearch, appliedTenant, appliedStatus, tenantForFilter]);

  const metrics = useMemo(() => ({
    total: filteredTransactions.length,
    PAID: filteredTransactions.filter((transaction) => transaction.status === 'PAID').length,
    PENDING: filteredTransactions.filter((transaction) => transaction.status === 'PENDING').length,
    UNPAID: filteredTransactions.filter((transaction) => transaction.status === 'UNPAID').length,
  }), [filteredTransactions]);

  const applyStatusFilter = (status) => {
    setStatusFilter(status);
    setAppliedStatus(status);
    setIsDrawerOpen(true);
  };

  const handleApplyFilter = () => {
    setAppliedSearch(searchKeyword.trim());
    setAppliedTenant(selectedTenant);
    setAppliedStatus(statusFilter);
  };

  const handleResetFilter = () => {
    setSearchKeyword(''); setAppliedSearch('');
    setSelectedTenant('all'); setAppliedTenant('all');
    setStatusFilter('ALL'); setAppliedStatus('ALL');
    setTimeFilterType('7-hari');
  };

  const goToIntegrationSettings = () => navigate('/super-admin/platform-settings?tab=integrations');

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12 font-sans text-ink-super-admin">
      <PageHeader code="SA-04 / SUPER ADMIN TKI" role="PENGAWASAN TRANSAKSI" title="Pengawasan Transaksi" description="Ringkasan invoice lintas tenant. Data pada prototipe ini bersifat baca-saja dan ilustratif.">
        <Badge variant="TERTANGGUHKAN" className="flex shrink-0 items-center gap-1.5 self-start border-border-super-admin bg-surface-super-admin px-3 py-1 text-xs text-muted-super-admin sm:self-auto"><Lock className="h-3.5 w-3.5" /><span>BACA-SAJA</span></Badge>
      </PageHeader>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statusCards.map((card) => <MetricCard key={card.status} title={card.title} value={card.status === 'ALL' ? metrics.total : metrics[card.status]} desc={card.description} actionText="Lihat invoice" actionIcon={<ArrowRight className="h-3.5 w-3.5" />} onClick={() => applyStatusFilter(card.status)} />)}
      </div>

      <section className="space-y-4 rounded-2xl border border-border-super-admin bg-surface-super-admin p-4 shadow-xs" aria-label="Filter invoice dan rentang waktu">
        <div className="flex flex-col items-start justify-between gap-3 border-b border-border-super-admin pb-3 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-super-admin" />
            <span className="text-xs font-bold text-muted-super-admin">Rentang tampilan:</span>
            <ToggleGroup
              label="Rentang grafik"
              items={TIME_RANGES}
              value={timeFilterType}
              onChange={setTimeFilterType}
              variant="segmented-primary"
            />
          </div>
          <span className="text-[11px] text-muted-super-admin">Tren ilustratif · {rangeLabel[timeFilterType]}</span>
        </div>

        <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <SearchInput
              label="Cari invoice / nomor transaksi"
              placeholder="Nomor invoice, referensi, atau tenant"
              value={searchKeyword}
              onChange={(event) => setSearchKeyword(event.target.value)}
              labelClassName="font-bold text-muted-super-admin"
            />
          </div>
          <Select
            id="transaction-tenant"
            label="Tenant"
            leftIcon={Building2}
            variant="unstyled"
            value={selectedTenant}
            onChange={(event) => setSelectedTenant(event.target.value)}
            wrapperClassName="space-y-1 sm:col-span-3"
            labelClassName="font-bold text-muted-super-admin"
            className="min-h-10 w-full rounded-xl border border-border-super-admin bg-surface-super-admin px-3.5 py-2 text-xs font-semibold text-ink-super-admin"
          >
            <option value="all">Seluruh tenant</option>
            {tenants.map((tenant) => <option key={tenant.id} value={tenant.id}>{tenant.name}</option>)}
          </Select>
          <Select
            id="transaction-status"
            label="Status invoice"
            variant="unstyled"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            wrapperClassName="space-y-1 sm:col-span-2"
            labelClassName="font-bold text-muted-super-admin"
            className="min-h-10 w-full rounded-xl border border-border-super-admin bg-surface-super-admin px-3.5 py-2 text-xs font-semibold text-ink-super-admin"
          >
            <option value="ALL">Semua status</option>
            <option value="PAID">Lunas</option>
            <option value="PENDING">Menunggu</option>
            <option value="UNPAID">Belum lunas</option>
          </Select>
          <div className="flex gap-2 sm:col-span-2">
            <Button variant="primary" size="md" onClick={handleApplyFilter} className="flex-1">Terapkan</Button>
            <Button variant="secondary" size="md" onClick={handleResetFilter} className="px-3">Reset</Button>
          </div>
        </div>
        <p className="text-[11px] text-muted-super-admin" aria-live="polite">{filteredTransactions.length} invoice ditampilkan · {appliedTenant === 'all' ? 'seluruh tenant' : tenantForFilter?.name || 'tenant'}</p>
      </section>

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <TransactionTrendChart
            data={activeTrendData}
            timeRangeLabel={rangeLabel[timeFilterType]}
          />
        </div>

        <div className="lg:col-span-5">
          <MonitoringConditionsWidget
            onPendingClick={() => applyStatusFilter('PENDING')}
            onIntegrationClick={goToIntegrationSettings}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
        <PaymentStatusPieChart transactions={filteredTransactions} />
        <PaymentMethodChart transactions={filteredTransactions} />
      </div>

      <div className="flex flex-col items-center justify-between gap-4 border-t border-border-super-admin pt-4 sm:flex-row">
        <Button variant="primary" size="lg" onClick={() => setIsDrawerOpen(true)} className="w-full px-5 sm:w-auto">
          Buka daftar transaksi
        </Button>

        <Button variant="secondary" size="lg" onClick={goToIntegrationSettings} className="w-full px-5 sm:w-auto">
          Kelola integrasi
        </Button>
      </div>

      <div className="flex flex-col items-start justify-between gap-2 border-t border-border-super-admin pt-4 text-[10px] text-muted-super-admin sm:flex-row"><span>SPMB · data demonstrasi lokal</span><span>Pantauan baca-saja; perubahan status transaksi tidak tersedia.</span></div>
      <TransactionListDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} transactions={filteredTransactions} />
    </div>
  );
}
