import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Plus } from 'lucide-react';
import { Alert, FilterBar, PageHeader, SearchInput, Select } from '@/components/ui';
import { MetricCard, TenantDetailDrawer, TenantTable } from '@/components/super-admin';
import { useAuth } from '@/hooks/useAuth';
import { getSuperAdminTenants, updateTenantStatus } from '@/services/superAdminDataService';

export default function TenantManagement() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [tenants, setTenants] = useState(getSuperAdminTenants);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [appliedStatus, setAppliedStatus] = useState('Semua');
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [storageError, setStorageError] = useState('');

  const filteredTenants = useMemo(() => tenants.filter((item) => {
    const keyword = appliedSearch.trim().toLowerCase();
    const matchKeyword = !keyword
      || item.name.toLowerCase().includes(keyword)
      || item.slug.toLowerCase().includes(keyword)
      || item.code.toLowerCase().includes(keyword);
    const matchStatus = appliedStatus === 'Semua' || item.status === appliedStatus;
    return matchKeyword && matchStatus;
  }), [tenants, appliedSearch, appliedStatus]);

  const metrics = useMemo(() => ({
    total: tenants.length,
    aktif: tenants.filter((tenant) => tenant.status === 'AKTIF').length,
    belumAktif: tenants.filter((tenant) => tenant.status === 'BELUM_AKTIF').length,
    ditangguhkan: tenants.filter((tenant) => tenant.status === 'TERTANGGUHKAN').length,
  }), [tenants]);

  const applyStatus = (status) => {
    setStatusFilter(status);
    setAppliedStatus(status);
    setSearchKeyword('');
    setAppliedSearch('');
  };

  const handleStatusChange = (tenantId, status) => {
    const updatedTenant = updateTenantStatus(tenantId, status, user?.name || 'Super Admin TKI');
    if (!updatedTenant) {
      setStorageError('Perubahan tidak tersimpan. Periksa ruang penyimpanan browser lalu coba lagi.');
      return;
    }
    setTenants(getSuperAdminTenants());
    setSelectedTenant(updatedTenant);
    setStorageError('');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12 font-sans text-ink-super-admin">
      <PageHeader
        code="SA-02 - DAFTAR"
        role="SUPER ADMIN TKI"
        title="Institusi / Tenant"
        description="Kelola institusi pelanggan platform dan status tenant. Perubahan tersimpan di browser ini selama backend Super Admin belum tersedia."
        actionText={<span className="flex items-center gap-1.5"><Plus className="h-3.5 w-3.5" /><span>Tambah Tenant</span></span>}
        onActionClick={() => navigate('/super-admin/tenant/tambah')}
      />

      {location.state?.createdTenant && (
        <Alert variant="success" role="status">
          Tenant “{location.state.createdTenant}” berhasil ditambahkan. Profil admin awal sudah tersedia di menu Pengguna.
        </Alert>
      )}

      {storageError && <Alert variant="error" message={storageError} />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="TOTAL TENANT" value={metrics.total} desc="Seluruh organisasi terdaftar" actionText="Lihat semua" actionIcon={<ArrowRight className="h-3.5 w-3.5" />} onClick={() => applyStatus('Semua')} />
        <MetricCard title="AKTIF" value={metrics.aktif} desc="Tenant berstatus aktif" actionText="Lihat tenant aktif" actionIcon={<ArrowRight className="h-3.5 w-3.5" />} onClick={() => applyStatus('AKTIF')} />
        <MetricCard title="BELUM AKTIF" value={metrics.belumAktif} desc="Memerlukan aktivasi" actionText="Lihat tenant" actionIcon={<ArrowRight className="h-3.5 w-3.5" />} onClick={() => applyStatus('BELUM_AKTIF')} />
        <MetricCard title="DITANGGUHKAN" value={metrics.ditangguhkan} desc="Histori tetap disimpan" actionText="Lihat tenant" actionIcon={<ArrowRight className="h-3.5 w-3.5" />} onClick={() => applyStatus('TERTANGGUHKAN')} />
      </div>

      <section className="space-y-4 pt-2" aria-labelledby="tenant-list-title">
        <div className="flex items-center justify-between gap-3">
          <h2 id="tenant-list-title" className="text-base font-semibold text-ink-super-admin">Daftar institusi</h2>
          <span className="text-xs text-muted-super-admin">{filteredTenants.length} dari {tenants.length} tenant</span>
        </div>

        <FilterBar
          onApply={() => { setAppliedSearch(searchKeyword.trim()); setAppliedStatus(statusFilter); }}
          onReset={() => { setSearchKeyword(''); setStatusFilter('Semua'); setAppliedSearch(''); setAppliedStatus('Semua'); }}
        >
          <div className="sm:col-span-7">
            <SearchInput
              label="Cari nama institusi"
              placeholder="Nama, kode, atau alamat portal"
              value={searchKeyword}
              onChange={(event) => setSearchKeyword(event.target.value)}
              labelClassName="font-bold text-muted-super-admin"
            />
          </div>
          <Select
            id="tenant-status-filter"
            label="Status"
            variant="unstyled"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            wrapperClassName="sm:col-span-5"
            labelClassName="font-bold text-muted-super-admin"
            className="min-h-10 w-full cursor-pointer rounded-xl border border-border-super-admin bg-surface-super-admin px-3.5 py-2 text-xs font-semibold text-ink-super-admin focus:outline-none focus:ring-1 focus:ring-primary-super-admin"
          >
            <option value="Semua">Semua status</option>
            <option value="AKTIF">Aktif</option>
            <option value="BELUM_AKTIF">Belum aktif</option>
            <option value="TERTANGGUHKAN">Ditangguhkan</option>
          </Select>
        </FilterBar>

        <TenantTable tenantList={filteredTenants} onOpenDetail={(tenant) => { setSelectedTenant(tenant); setIsDrawerOpen(true); }} />
      </section>

      <TenantDetailDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        tenant={selectedTenant}
        onStatusChange={handleStatusChange}
      />
    </div>
  );
}
