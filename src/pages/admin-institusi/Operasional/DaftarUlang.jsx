import React, { useMemo, useState } from 'react';
import { Check, Eye } from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  Drawer,
  EmptyTableRow,
  PageHeader,
  SearchInput,
  SectionCard,
  Select,
  Textarea,
} from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { useAdmissionWorkspace } from '@/hooks/useAdmissionWorkspace';
import { formatShortTimestamp } from '@/utils/formatDate';
import { hasAdminPermission } from '../../../utils/adminPermissions';

export default function DaftarUlang() {
  const { user } = useAuth();
  const [workspace, updateWorkspace] = useAdmissionWorkspace(user?.tenant);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua status');
  const [selectedApplicationId, setSelectedApplicationId] = useState('');
  const [actionNote, setActionNote] = useState('');
  const [notice, setNotice] = useState(null);
  const canView = hasAdminPermission(user, 'rereg:view');
  const canVerify = hasAdminPermission(user, 'rereg:verify');
  const canComplete = hasAdminPermission(user, 'rereg:complete');

  const acceptedApplications = useMemo(() => workspace.applications.filter((application) => {
    const result = workspace.results[application.id];
    return result?.decision === 'Diterima' && result.published;
  }), [workspace.applications, workspace.results]);

  const rows = useMemo(() => acceptedApplications.filter((application) => {
    const registration = workspace.reRegistrations.find((item) => item.applicationId === application.id);
    const query = search.trim().toLocaleLowerCase('id-ID');
    const matchesSearch = !query || [application.id, application.childName, application.offering].some((value) => value.toLocaleLowerCase('id-ID').includes(query));
    const matchesStatus = statusFilter === 'Semua status' || registration?.status === statusFilter;
    return matchesSearch && matchesStatus;
  }), [acceptedApplications, workspace.reRegistrations, search, statusFilter]);

  const selectedApplication = acceptedApplications.find((application) => application.id === selectedApplicationId);
  const registration = workspace.reRegistrations.find((item) => item.applicationId === selectedApplicationId);
  const requiredDocsReady = registration?.documents.every((document) => document.status === 'Terverifikasi');
  const obligationsReady = registration?.paymentStatus === 'Lunas';
  const reservedSeatExists = workspace.capacities.some((capacity) => capacity.offering === selectedApplication?.offering && capacity.reserved > 0);

  const verifyDocument = (documentIndex) => {
    if (!canVerify || !registration) return;
    updateWorkspace((current) => ({
      ...current,
      reRegistrations: current.reRegistrations.map((item) => item.applicationId !== selectedApplicationId ? item : {
        ...item,
        documents: item.documents.map((document, index) => index === documentIndex ? { ...document, status: 'Terverifikasi' } : document),
        status: 'Dalam Verifikasi',
      }),
    }));
  };

  const requestCorrection = () => {
    if (!canVerify || !actionNote.trim() || !registration) return;
    updateWorkspace((current) => ({
      ...current,
      reRegistrations: current.reRegistrations.map((item) => item.applicationId === selectedApplicationId ? { ...item, status: 'Perlu Koreksi', note: actionNote.trim() } : item),
    }));
    setActionNote('');
    setNotice({ type: 'success', text: 'Catatan koreksi disimpan pada workspace lokal.' });
  };

  const completeRegistration = () => {
    if (!canComplete || !registration || !requiredDocsReady || !obligationsReady || !reservedSeatExists || registration.status === 'Selesai') return;
    updateWorkspace((current) => ({
      ...current,
      reRegistrations: current.reRegistrations.map((item) => item.applicationId === selectedApplicationId ? { ...item, status: 'Selesai', completedAt: formatShortTimestamp() } : item),
      capacities: current.capacities.map((capacity) => capacity.offering === selectedApplication.offering ? { ...capacity, reserved: Math.max(0, capacity.reserved - 1), confirmed: capacity.confirmed + 1 } : capacity),
      applications: current.applications.map((application) => application.id === selectedApplicationId ? { ...application, reRegistrationStatus: 'Selesai' } : application),
    }));
    setNotice({ type: 'success', text: 'Daftar ulang selesai. Kursi reserved dipindahkan menjadi confirmed.' });
  };

  if (!canView) {
    return (
      <Alert variant="error" className="mx-auto max-w-7xl p-5">
        Akun ini tidak memiliki izin melihat data daftar ulang.
      </Alert>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-10 text-ink-super-admin">
      <PageHeader
        variant="module"
        code="DAFTAR ULANG"
        title="Daftar ulang"
        description="Verifikasi kewajiban peserta diterima. Status pembayaran tampil baca-saja dan dikelola dari modul Pembayaran."
      />
      <Alert variant="info" role="note" className="text-xs">
        Hanya hasil diterima yang sudah dipublikasikan dapat masuk daftar ulang. Penyelesaian mengonfirmasi kursi peserta.
      </Alert>
      {notice && (
        <Alert
          variant={notice.type === 'success' ? 'success' : 'error'}
          role={notice.type === 'error' ? 'alert' : 'status'}
          message={notice.text}
        />
      )}

      <SectionCard title="Peserta diterima" description={`${rows.length} peserta sesuai filter`}>
        <div className="grid gap-3 border-b border-border-super-admin p-4 sm:grid-cols-[minmax(16rem,1fr)_14rem]">
          <SearchInput
            label="Cari peserta daftar ulang"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari nama atau nomor pendaftaran..."
            variant="admin"
          />
          <Select
            label="Status daftar ulang"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            variant="admin"
            options={['Semua status', ...new Set(workspace.reRegistrations.map((item) => item.status))]}
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-187.5 text-left text-sm">
            <thead className="bg-surface-muted-super-admin text-xs text-muted-super-admin">
              <tr>
                <th className="px-4 py-3">Nomor pendaftaran</th>
                <th className="px-4 py-3">Nama anak</th>
                <th className="px-4 py-3">Offering</th>
                <th className="px-4 py-3">Batas waktu</th>
                <th className="px-4 py-3">Dokumen</th>
                <th className="px-4 py-3">Tagihan baca saja</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">
                  <span className="sr-only">Detail</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-super-admin">
              {rows.length ? rows.map((application) => {
                const item = workspace.reRegistrations.find((entry) => entry.applicationId === application.id);
                const docCount = item?.documents.filter((document) => document.status === 'Terverifikasi').length ?? 0;
                return (
                  <tr key={application.id}>
                    <td className="px-4 py-3 font-semibold">{application.id}</td>
                    <td className="px-4 py-3">{application.childName}</td>
                    <td className="px-4 py-3">{application.offering}</td>
                    <td className="px-4 py-3">{item?.dueDate ?? '-'}</td>
                    <td className="px-4 py-3">{docCount}/{item?.documents.length ?? 0} terverifikasi</td>
                    <td className="px-4 py-3"><Badge variant={item?.paymentStatus} size="md" shape="rounded">{item?.paymentStatus || 'Belum ada status'}</Badge></td>
                    <td className="px-4 py-3"><Badge variant={item?.status} size="md" shape="rounded">{item?.status || 'Belum ada status'}</Badge></td>
                    <td className="px-4 py-3">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => { setSelectedApplicationId(application.id); setActionNote(item?.note ?? ''); }}
                        aria-label={`Detail daftar ulang ${application.childName}`}
                        className="text-primary-admin-institusi hover:bg-info-surface"
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      </Button>
                    </td>
                  </tr>
                );
              }) : <EmptyTableRow colSpan={8} query={Boolean(search || statusFilter !== 'Semua status')} />}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <Drawer
        isOpen={Boolean(selectedApplication && registration)}
        onClose={() => setSelectedApplicationId('')}
        eyebrow={selectedApplication ? `PESERTA DITERIMA ${selectedApplication.id}` : ''}
        title={selectedApplication?.childName}
        subtitle={selectedApplication && registration ? `${selectedApplication.offering} · batas ${registration.dueDate}` : undefined}
        size="lg"
        closeLabel="Tutup detail daftar ulang"
        footer={registration && (
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
            <Button
              variant="outline-warning"
              size="lg"
              onClick={requestCorrection}
              disabled={!canVerify || !actionNote.trim() || registration.status === 'Selesai'}
            >
              Minta koreksi
            </Button>
            <Button
              variant="primary"
              size="lg"
              onClick={completeRegistration}
              disabled={!canComplete || !requiredDocsReady || !obligationsReady || !reservedSeatExists || registration.status === 'Selesai'}
              title={
                !requiredDocsReady ? 'Verifikasi seluruh dokumen wajib terlebih dahulu.'
                  : !obligationsReady ? 'Tagihan daftar ulang harus lunas di modul Pembayaran.'
                    : !reservedSeatExists ? 'Kapasitas reserved untuk peserta ini tidak tersedia.'
                      : undefined
              }
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              Konfirmasi selesai
            </Button>
          </div>
        )}
      >
        {registration && (
          <>
            <section className="flex items-center justify-between gap-3">
              <h3 className="text-sm font-bold">Status daftar ulang</h3>
              <Badge variant={registration.status} size="md" shape="rounded">{registration.status}</Badge>
            </section>

            <section>
              <h3 className="mb-3 text-sm font-bold">Persyaratan &amp; dokumen</h3>
              <ul className="divide-y divide-border-super-admin rounded-lg border border-border-super-admin">
                {registration.documents.map((document, index) => (
                  <li key={document.name} className="flex flex-wrap items-center justify-between gap-3 p-3">
                    <div>
                      <p className="text-sm font-medium">{document.name}</p>
                      <div className="mt-1">
                        <Badge variant={document.status} size="md" shape="rounded">{document.status}</Badge>
                      </div>
                    </div>
                    {canVerify && document.status === 'Lengkap' && (
                      <Button variant="secondary" size="lg" onClick={() => verifyDocument(index)} className="px-3 text-xs">
                        <Check className="h-4 w-4" aria-hidden="true" />
                        Verifikasi
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h3 className="mb-3 text-sm font-bold">Status tagihan</h3>
              <div className="flex items-center justify-between rounded-lg border border-border-super-admin p-3">
                <p className="text-sm">Kewajiban daftar ulang</p>
                <Badge variant={registration.paymentStatus} size="md" shape="rounded">{registration.paymentStatus}</Badge>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted-super-admin">Jika status pembayaran belum lunas, buka modul Pembayaran untuk melihat atau memverifikasi transaksi.</p>
            </section>

            {registration.note && (
              <section>
                <h3 className="mb-2 text-sm font-bold">Catatan</h3>
                <Alert variant="warning" role="note">{registration.note}</Alert>
              </section>
            )}

            <Textarea
              id="rereg-note"
              label="Catatan atau alasan koreksi"
              value={actionNote}
              onChange={(event) => setActionNote(event.target.value)}
              rows={4}
              variant="admin"
              placeholder="Wajib diisi saat meminta koreksi"
            />
          </>
        )}
      </Drawer>
    </div>
  );
}
