import { useEffect, useMemo, useState } from 'react';
import { FileText, ListFilter, WalletCards } from 'lucide-react';
import { Alert, EmptyState, PageHeader, SearchInput, Select, Tabs } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { SANTRI_PORTAL } from '@/data/santriPortalData';
import { ADMISSION_WORKSPACE_KEY } from '@/data/admissionWorkspace';
import { choosePortalPaymentMethod, getGuardianId, submitPortalPaymentProof } from '@/services/santriPortalService';
import { loadAdmissionWorkspace } from '@/services/admissionWorkspaceService';
import { getLandingPageTenantId } from '@/utils/landingPageStorage';
import { savePortalFile, validatePortalFile } from '@/services/santriFileService';
import {
  InvoiceCard,
  PaymentDetailDrawer,
  PaymentReport,
  PaymentSummaryCards,
} from './components';

const STATUS_OPTIONS = ['Semua status', 'Menunggu Pembayaran', 'Menunggu Verifikasi', 'Bermasalah', 'Lunas'];
const VIEW_TABS = [
  { id: 'invoices', label: 'Daftar tagihan', icon: WalletCards },
  { id: 'report', label: 'Laporan pembayaran', icon: FileText },
];

function getStatusRank(status) {
  return {
    'Menunggu Pembayaran': 0,
    Bermasalah: 1,
    'Menunggu Verifikasi': 2,
    Lunas: 3,
  }[status] ?? 4;
}

export default function TagihanPembayaran() {
  const { user } = useAuth();
  const tenantId = getLandingPageTenantId(user?.tenant || user?.tenantId || SANTRI_PORTAL.tenantId);
  const guardianId = getGuardianId(user);
  const [workspace, setWorkspace] = useState(() => loadAdmissionWorkspace(tenantId));
  const [loadError, setLoadError] = useState('');
  const [activeView, setActiveView] = useState('invoices');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua status');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key !== `${ADMISSION_WORKSPACE_KEY}:${tenantId}`) return;
      try {
        setWorkspace(loadAdmissionWorkspace(tenantId));
        setLoadError('');
      } catch {
        setLoadError('Pembaruan status pembayaran tidak dapat dimuat. Muat ulang halaman.');
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [tenantId]);

  const applicationsById = useMemo(
    () => new Map(workspace.applications.map((application) => [application.id, application])),
    [workspace.applications],
  );

  const invoices = useMemo(() => {
    if (!guardianId) return [];
    return workspace.invoices
      .filter((invoice) => {
        const application = applicationsById.get(invoice.applicationId);
        return application?.tenantId === tenantId
          && application?.guardianId === guardianId
          && (!invoice.tenantId || invoice.tenantId === tenantId)
          && (!invoice.guardianId || invoice.guardianId === guardianId);
      })
      .sort((left, right) => getStatusRank(left.status) - getStatusRank(right.status)
        || String(left.dueDate || '').localeCompare(String(right.dueDate || '')));
  }, [applicationsById, guardianId, tenantId, workspace.invoices]);

  const visibleInvoices = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('id-ID');
    return invoices.filter((invoice) => {
      const application = applicationsById.get(invoice.applicationId);
      const fields = [invoice.id, invoice.applicationId, invoice.childName, invoice.type, invoice.method, invoice.transactionId, application?.offering];
      const matchesQuery = !normalizedQuery || fields.some((value) => String(value || '').toLocaleLowerCase('id-ID').includes(normalizedQuery));
      const matchesStatus = statusFilter === 'Semua status' || invoice.status === statusFilter;
      return matchesQuery && matchesStatus;
    });
  }, [applicationsById, invoices, query, statusFilter]);

  const selectedInvoice = invoices.find((invoice) => invoice.id === selectedInvoiceId) || null;
  const scope = { tenantId, guardianId, period: SANTRI_PORTAL.period };

  const refreshWorkspace = () => {
    try {
      setWorkspace(loadAdmissionWorkspace(tenantId));
      setLoadError('');
    } catch {
      setLoadError('Perubahan tersimpan, tetapi data tagihan tidak dapat dimuat ulang. Muat ulang halaman.');
    }
  };

  const handleChooseMethod = (invoice, methodId) => {
    const result = choosePortalPaymentMethod(scope, invoice.id, methodId);
    if (result.ok) refreshWorkspace();
    return result;
  };

  const handleSubmitProof = async (invoice, file) => {
    const validationError = validatePortalFile(file);
    if (validationError) return { ok: false, error: validationError };

    const fileKey = `${tenantId}:${guardianId}:invoice:${invoice.id}:proof:${Date.now()}`;
    setIsSaving(true);
    try {
      await savePortalFile(fileKey, file);
      const result = submitPortalPaymentProof(scope, invoice.id, {
        fileKey,
        fileName: file.name,
        fileType: file.type,
        fileSize: file.size,
        uploadedAt: new Date().toISOString(),
      });
      if (result.ok) refreshWorkspace();
      return result;
    } catch (error) {
      return { ok: false, error: error.message || 'Bukti pembayaran tidak dapat disimpan. Coba lagi.' };
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-10">
      <PageHeader
        variant="portal"
        title="Tagihan & Pembayaran"
        description="Lihat kewajiban pembayaran, status verifikasi, dan riwayat transaksi untuk pengajuan yang terhubung ke akun wali ini."
      />

      <PaymentSummaryCards invoices={invoices} />

      <Tabs
        items={VIEW_TABS}
        value={activeView}
        onChange={setActiveView}
        ariaLabel="Bagian tagihan dan pembayaran"
        variant="buttons"
        idPrefix="payment-view-tab"
        className="print:hidden"
      />

      {loadError ? (
        <Alert variant="error" message={loadError} />
      ) : !guardianId ? (
        <Alert
          variant="warning"
          role="alert"
          message="Sesi akun wali belum memiliki identitas. Keluar lalu masuk kembali untuk melihat tagihan."
        />
      ) : activeView === 'report' ? (
        <PaymentReport invoices={invoices} />
      ) : (
        <section className="space-y-4" aria-labelledby="invoice-list-title">
          <div className="flex flex-col gap-3 rounded-xl border border-border-super-admin bg-surface-super-admin p-4 sm:grid sm:grid-cols-[minmax(0,1fr)_minmax(12rem,0.7fr)]">
            <SearchInput
              label="Cari tagihan"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Nama santri, nomor tagihan..."
              variant="portal"
              className="border-[#818D9A]"
            />
            <Select
              label="Status pembayaran"
              leftIcon={ListFilter}
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              variant="portal"
              options={STATUS_OPTIONS}
              labelClassName="text-xs"
            />
          </div>

          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="invoice-list-title" className="text-lg font-bold text-ink-super-admin">Daftar tagihan</h2>
              <p className="mt-1 text-sm text-muted-super-admin">{visibleInvoices.length} dari {invoices.length} tagihan</p>
            </div>
          </div>

          {invoices.length === 0 ? (
            <EmptyState
              icon={WalletCards}
              title="Belum ada tagihan"
              description="Tagihan akan muncul setelah pesantren menerbitkannya untuk pengajuan yang terhubung ke akun wali ini. Jika pengajuan sudah dikirim tetapi tagihan belum tampil, hubungi sekretariat pesantren."
              className="sm:p-8"
            />
          ) : visibleInvoices.length === 0 ? (
            <EmptyState
              title="Tagihan tidak ditemukan"
              description="Ubah kata kunci atau status untuk melihat tagihan lain."
              dashed={false}
              align="center"
            />
          ) : (
            <div className="space-y-3">
              {visibleInvoices.map((invoice) => (
                <InvoiceCard
                  key={invoice.id}
                  invoice={invoice}
                  application={applicationsById.get(invoice.applicationId)}
                  onOpen={(item) => setSelectedInvoiceId(item.id)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      <p className="text-xs leading-5 text-muted-super-admin print:hidden">Status pembayaran diperbarui oleh pesantren. Tagihan hanya ditampilkan jika terhubung ke akun wali ini.</p>

      {selectedInvoice && (
        <PaymentDetailDrawer
          key={selectedInvoice.id}
          invoice={selectedInvoice}
          application={applicationsById.get(selectedInvoice.applicationId)}
          onClose={() => setSelectedInvoiceId('')}
          onChooseMethod={handleChooseMethod}
          onSubmitProof={handleSubmitProof}
          isSaving={isSaving}
        />
      )}
    </div>
  );
}
