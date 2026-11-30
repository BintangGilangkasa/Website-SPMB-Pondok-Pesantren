import { useMemo, useState } from 'react';
import { ArrowRight, UserPlus } from 'lucide-react';
import { FilterBar, PageHeader, SearchInput, Select } from '@/components/ui';
import { InviteAdminModal, MetricCard, UserDetailDrawer, UsersTable } from '@/components/super-admin';
import { getSuperAdminTenants, getSuperAdminUsers, saveSuperAdminUsers } from '@/services/superAdminDataService';

const tabs = [
  { id: 'akun-platform', label: 'Akun Platform' },
  { id: 'admin-awal-tenant', label: 'Admin Awal Tenant' },
  { id: 'role-platform', label: 'Role Platform' },
  { id: 'riwayat-akses', label: 'Riwayat Akses' },
];

function getJakartaTimestamp() {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day} ${values.hour}:${values.minute}`;
}

function getNextUserId(users) {
  const sequence = users.reduce((highest, user) => {
    const match = user.id.match(/(\d+)$/);
    return Math.max(highest, match ? Number(match[1]) : 0);
  }, 0) + 1;
  return `USR-${String(sequence).padStart(3, '0')}`;
}

function filterTabUsers(activeTab, users) {
  if (activeTab === 'admin-awal-tenant') return users.filter((user) => user.role === 'Admin Utama Pesantren');
  if (activeTab === 'role-platform') return users.filter((user) => user.role !== 'Admin Utama Pesantren');
  if (activeTab === 'riwayat-akses') return users.filter((user) => user.lastLogin && user.lastLogin !== 'Belum Pernah' && user.lastLogin !== 'Belum pernah');
  return users;
}

export default function UsersAndAccess() {
  const [usersList, setUsersList] = useState(getSuperAdminUsers);
  const [tenants] = useState(getSuperAdminTenants);
  const [activeTab, setActiveTab] = useState('akun-platform');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [roleFilter, setRoleFilter] = useState('Semua');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [appliedRole, setAppliedRole] = useState('Semua');
  const [appliedStatus, setAppliedStatus] = useState('Semua');
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [storageError, setStorageError] = useState('');

  const metrics = useMemo(() => ({
    total: usersList.length,
    aktif: usersList.filter((user) => user.status === 'AKTIF').length,
    adminAwal: usersList.filter((user) => user.role === 'Admin Utama Pesantren').length,
    rolePlatform: usersList.filter((user) => user.role !== 'Admin Utama Pesantren').length,
  }), [usersList]);

  const filteredUsers = useMemo(() => {
    const query = appliedSearch.trim().toLowerCase();
    return filterTabUsers(activeTab, usersList).filter((user) => {
      const matchKeyword = !query
        || user.name.toLowerCase().includes(query)
        || user.email.toLowerCase().includes(query)
        || (user.tenant || '').toLowerCase().includes(query);
      const matchRole = appliedRole === 'Semua' || user.role === appliedRole;
      const matchStatus = appliedStatus === 'Semua' || user.status === appliedStatus;
      return matchKeyword && matchRole && matchStatus;
    });
  }, [usersList, activeTab, appliedSearch, appliedRole, appliedStatus]);

  const setQuickFilter = (status) => {
    setActiveTab('akun-platform');
    setAppliedSearch('');
    setAppliedRole('Semua');
    setRoleFilter('Semua');
    setAppliedStatus(status);
    setStatusFilter(status);
  };

  const setQuickTab = (tab) => {
    setActiveTab(tab);
    setSearchKeyword(''); setAppliedSearch('');
    setRoleFilter('Semua'); setAppliedRole('Semua');
    setStatusFilter('Semua'); setAppliedStatus('Semua');
  };

  const handleInviteSuccess = (newProfile) => {
    const newUser = {
      ...newProfile,
      id: getNextUserId(usersList),
      status: 'NONAKTIF',
      avatarBg: 'bg-surface-accent-super-admin',
      avatarColor: 'text-primary-super-admin',
      joinedAt: getJakartaTimestamp(),
      lastLogin: 'Belum pernah',
    };
    const updatedUsers = [newUser, ...usersList];
    if (!saveSuperAdminUsers(updatedUsers)) {
      setStorageError('Profil tidak tersimpan. Periksa penyimpanan browser dan coba lagi.');
      return false;
    }
    setUsersList(updatedUsers);
    setStorageError('');
    return true;
  };

  const handleStatusChange = (userId, status) => {
    const updatedUsers = usersList.map((user) => user.id === userId ? { ...user, status } : user);
    if (!saveSuperAdminUsers(updatedUsers)) {
      setStorageError('Perubahan status tidak tersimpan. Periksa penyimpanan browser dan coba lagi.');
      return;
    }
    setUsersList(updatedUsers);
    setSelectedUser((current) => current?.id === userId ? { ...current, status } : current);
    setStorageError('');
  };

  const handleApplyFilter = () => {
    setAppliedSearch(searchKeyword.trim());
    setAppliedRole(roleFilter);
    setAppliedStatus(statusFilter);
  };

  const handleResetFilter = () => {
    setSearchKeyword(''); setRoleFilter('Semua'); setStatusFilter('Semua');
    setAppliedSearch(''); setAppliedRole('Semua'); setAppliedStatus('Semua');
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12 font-sans text-ink-super-admin">
      <PageHeader
        code="PENGGUNA & HAK AKSES / SA-03"
        role="SUPER ADMIN TKI"
        title="Pengguna & Hak Akses"
        description="Kelola profil admin tenant dan akun peran platform. Perubahan di halaman ini tersimpan sebagai data simulasi lokal."
      >
        <div className="flex shrink-0 items-center gap-2 self-start sm:self-auto">
          <button type="button" onClick={handleResetFilter} className="min-h-10 rounded-xl border border-border-super-admin bg-surface-super-admin px-3.5 py-2 text-xs font-semibold text-ink-super-admin transition-colors hover:bg-surface-accent-super-admin">Reset filter</button>
          <button type="button" onClick={() => setIsInviteModalOpen(true)} className="flex min-h-10 items-center gap-1.5 rounded-xl bg-primary-super-admin px-4 py-2 text-xs font-bold text-on-emphasis-super-admin shadow-xs transition-colors hover:bg-primary-hover-super-admin"><UserPlus className="h-4 w-4" /><span>Tambah profil</span></button>
        </div>
      </PageHeader>

      {storageError && <p className="rounded-lg border border-error-border bg-error-surface px-4 py-3 text-sm text-error-foreground" role="alert">{storageError}</p>}

      <div className="flex items-center gap-2 overflow-x-auto border-b border-border-super-admin pb-1" role="tablist" aria-label="Kategori pengguna">
        {tabs.map((tab) => <button key={tab.id} type="button" role="tab" aria-selected={activeTab === tab.id} onClick={() => setActiveTab(tab.id)} className={`min-h-10 whitespace-nowrap rounded-xl border px-4 py-2 text-xs font-bold transition-colors ${activeTab === tab.id ? 'border-primary-super-admin bg-primary-super-admin text-on-emphasis-super-admin' : 'border-border-super-admin bg-surface-super-admin text-muted-super-admin hover:bg-surface-muted-super-admin'}`}>{tab.label}</button>)}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard title="AKUN SIMULASI" value={metrics.total} desc="Profil tersimpan di browser ini" actionText="Lihat semua" actionIcon={<ArrowRight className="h-3.5 w-3.5" />} onClick={() => setQuickFilter('Semua')} />
        <MetricCard title="AKUN AKTIF" value={metrics.aktif} desc="Status profil lokal aktif" actionText="Lihat yang aktif" actionIcon={<ArrowRight className="h-3.5 w-3.5" />} onClick={() => setQuickFilter('AKTIF')} />
        <MetricCard title="ADMIN AWAL TENANT" value={metrics.adminAwal} desc="Peran utama di tenant" actionText="Lihat admin tenant" actionIcon={<ArrowRight className="h-3.5 w-3.5" />} onClick={() => setQuickTab('admin-awal-tenant')} />
        <MetricCard title="ROLE PLATFORM" value={metrics.rolePlatform} desc="Peran internal platform" actionText="Lihat role platform" actionIcon={<ArrowRight className="h-3.5 w-3.5" />} onClick={() => setQuickTab('role-platform')} />
      </div>

      <section className="space-y-4 pt-2" aria-label="Daftar pengguna">
        <FilterBar onApply={handleApplyFilter} onReset={handleResetFilter}>
          <div className="sm:col-span-6"><SearchInput label="Cari pengguna" placeholder="Nama, email, atau tenant" value={searchKeyword} onChange={(event) => setSearchKeyword(event.target.value)} /></div>
          <div className="space-y-1 sm:col-span-3"><label htmlFor="user-role-filter" className="text-xs font-bold text-muted-super-admin">Peran</label><Select id="user-role-filter" variant="unstyled" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} className="w-full rounded-xl border border-border-super-admin bg-surface-super-admin px-3.5 py-2 text-xs font-semibold text-ink-super-admin"><option value="Semua">Semua peran</option><option value="Admin Utama Pesantren">Admin Utama Pesantren</option><option value="Operator Platform">Operator Platform</option><option value="Pengawas Transaksi">Pengawas Transaksi</option></Select></div>
          <div className="space-y-1 sm:col-span-3"><label htmlFor="user-status-filter" className="text-xs font-bold text-muted-super-admin">Status profil</label><Select id="user-status-filter" variant="unstyled" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="w-full rounded-xl border border-border-super-admin bg-surface-super-admin px-3.5 py-2 text-xs font-semibold text-ink-super-admin"><option value="Semua">Semua status</option><option value="AKTIF">Aktif</option><option value="NONAKTIF">Nonaktif</option></Select></div>
        </FilterBar>
        <div className="flex items-center justify-between gap-3"><h2 className="text-sm font-semibold text-ink-super-admin">{tabs.find((tab) => tab.id === activeTab)?.label}</h2><span className="text-xs text-muted-super-admin">{filteredUsers.length} dari {filterTabUsers(activeTab, usersList).length} profil</span></div>
        <UsersTable userList={filteredUsers} onOpenDetail={(user) => { setSelectedUser(user); setIsDrawerOpen(true); }} />
      </section>

      <p className="rounded-2xl border border-border-super-admin bg-surface-super-admin p-4 text-xs leading-relaxed text-muted-super-admin">Profil admin awal yang dibuat bersama tenant akan muncul di sini. Status profil dan data tenant tersimpan di browser ini; pengiriman undangan dan autentikasi admin masih memerlukan backend.</p>

      <InviteAdminModal isOpen={isInviteModalOpen} onClose={() => setIsInviteModalOpen(false)} onInviteSuccess={handleInviteSuccess} existingUsers={usersList} tenants={tenants} />
      <UserDetailDrawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} user={selectedUser} onStatusChange={handleStatusChange} />
    </div>
  );
}
