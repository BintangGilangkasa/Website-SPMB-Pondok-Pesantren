import React, { useMemo, useState } from 'react';
import { Eye } from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  EmptyTableRow,
  PageHeader,
  SearchInput,
  SectionCard,
  Select,
} from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { useAdmissionWorkspace } from '@/hooks/useAdmissionWorkspace';
import { formatDateTime, formatShortTimestamp } from '@/utils/formatDate';
import { hasAdminPermission } from '../../../utils/adminPermissions';
import ApplicationDetailDrawer from '../../../components/admin-institusi/modules/ApplicationDetailDrawer';

const STATUS_OPTIONS = ['Semua status', 'Menunggu Verifikasi', 'Perlu Koreksi', 'Terverifikasi', 'Ditolak Administrasi'];

export default function PendaftarPlatform() {
  const { user } = useAuth();
  const [workspace, updateWorkspace] = useAdmissionWorkspace(user?.tenant);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Semua status');
  const [typeFilter, setTypeFilter] = useState('Semua jenis');
  const [selectedId, setSelectedId] = useState('');
  const [actionType, setActionType] = useState('');
  const [actionNote, setActionNote] = useState('');
  const canView = hasAdminPermission(user, 'application:view');
  const canVerify = hasAdminPermission(user, 'application:verify');
  const canCorrect = hasAdminPermission(user, 'application:request_correction');
  const canReject = hasAdminPermission(user, 'application:reject_admin');
  const selectAction = (type) => {
    setActionType(type);
    setActionNote('');
  };

  const rows = useMemo(() => workspace.applications.filter((application) => {
    const query = search.trim().toLocaleLowerCase('id-ID');
    const matchesQuery = !query || [application.id, application.childName, application.unit, application.offering].some((value) => value.toLocaleLowerCase('id-ID').includes(query));
    const matchesStatus = statusFilter === 'Semua status' || application.status === statusFilter;
    const matchesType = typeFilter === 'Semua jenis' || application.type === typeFilter;
    return matchesQuery && matchesStatus && matchesType;
  }), [workspace.applications, search, statusFilter, typeFilter]);

  const selected = workspace.applications.find((application) => application.id === selectedId);
  const selectedInvoice = selected && workspace.invoices.find((invoice) => invoice.applicationId === selected.id);
  const hasIncompleteDocuments = selected?.documents.some((document) => !['Terverifikasi'].includes(document.status));
  const canVerifyApplication = canVerify && selected?.status === 'Menunggu Verifikasi' && !hasIncompleteDocuments;

  const appendHistory = (application, label) => [...application.history, { date: formatShortTimestamp(), label }];

  const verifyDocument = (documentIndex) => {
    updateWorkspace((current) => ({
      ...current,
      applications: current.applications.map((application) => application.id !== selected.id ? application : {
        ...application,
        documents: application.documents.map((document, index) => index === documentIndex ? { ...document, status: 'Terverifikasi' } : document),
        history: appendHistory(application, `Dokumen ${application.documents[documentIndex].name} diverifikasi`),
      }),
    }));
  };

  const markDocumentReceived = (documentIndex) => {
    if (!canVerify || selected?.status !== 'Perlu Koreksi') return;
    updateWorkspace((current) => ({
      ...current,
      applications: current.applications.map((application) => application.id !== selected.id ? application : {
        ...application,
        documents: application.documents.map((document, index) => index === documentIndex ? { ...document, status: 'Lengkap' } : document),
        history: appendHistory(application, 'Unggahan dokumen ' + application.documents[documentIndex].name + ' diterima'),
      }),
    }));
  };

  const recordCorrectionReceived = () => {
    if (!canVerify || selected?.status !== 'Perlu Koreksi') return;
    updateWorkspace((current) => ({
      ...current,
      applications: current.applications.map((application) => application.id !== selected.id ? application : {
        ...application,
        status: 'Menunggu Verifikasi',
        correctionNote: '',
        history: appendHistory(application, 'Data koreksi diterima, menunggu verifikasi ulang'),
      }),
    }));
  };

  const verifyApplication = () => {
    if (!canVerifyApplication) return;
    updateWorkspace((current) => ({
      ...current,
      applications: current.applications.map((application) => application.id !== selected.id ? application : { ...application, status: 'Terverifikasi', history: appendHistory(application, 'Administrasi diverifikasi') }),
    }));
  };

  const saveNoteAction = () => {
    const reason = actionNote.trim();
    if (!reason || !selected || (actionType === 'correction' && !canCorrect) || (actionType === 'reject' && !canReject)) return;
    const nextStatus = actionType === 'correction' ? 'Perlu Koreksi' : 'Ditolak Administrasi';
    const actionLabel = actionType === 'correction' ? `Koreksi diminta: ${reason}` : `Ditolak administrasi: ${reason}`;
    updateWorkspace((current) => ({
      ...current,
      applications: current.applications.map((application) => application.id !== selected.id ? application : { ...application, status: nextStatus, correctionNote: reason, history: appendHistory(application, actionLabel) }),
    }));
    setActionNote('');
    setActionType('');
  };

  if (!canView) {
    return (
      <Alert variant="error" className="mx-auto max-w-7xl p-5">
        Akun ini tidak memiliki izin untuk melihat data pendaftar.
      </Alert>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-10 text-ink-super-admin">
      <PageHeader
        variant="module"
        code="ADMINISTRASI"
        title="Pendaftar"
        description="Periksa pengajuan, data formulir, dokumen, dan riwayat status. Verifikasi administrasi tidak menetapkan kelulusan."
      />
      <Alert variant="info" role="note" className="text-xs">
        Data contoh untuk pratinjau alur. Perubahan disimpan di browser ini dan belum dikirim ke server.
      </Alert>

      <SectionCard title="Daftar pengajuan" description={`${rows.length} pengajuan ditampilkan · nomor pengajuan berbeda dari jumlah anak unik`}>
        <div className="grid items-end gap-3 border-b border-border-super-admin p-4 sm:grid-cols-2 lg:grid-cols-[minmax(16rem,1fr)_12rem_12rem]">
          <SearchInput
            label="Cari pengajuan"
            srOnlyLabel
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari nomor, nama anak, satuan..."
            variant="admin"
          />
          <Select
            label="Status"
            variant="admin"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            options={STATUS_OPTIONS}
          />
          <Select
            label="Jenis pendaftar"
            variant="admin"
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            options={['Semua jenis', 'NEW', 'TRANSFER']}
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-237.5 text-left text-sm">
            <thead className="bg-surface-muted-super-admin text-xs text-muted-super-admin">
              <tr>
                <th className="px-4 py-3 font-semibold">Nomor pendaftaran</th>
                <th className="px-4 py-3 font-semibold">Nama anak</th>
                <th className="px-4 py-3 font-semibold">Jenis</th>
                <th className="px-4 py-3 font-semibold">Satuan / tingkat</th>
                <th className="px-4 py-3 font-semibold">Offering</th>
                <th className="px-4 py-3 font-semibold">Tanggal kirim</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold"><span className="sr-only">Detail</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-super-admin">
              {rows.length === 0 ? (
                <EmptyTableRow colSpan={8} query={Boolean(search || statusFilter !== 'Semua status' || typeFilter !== 'Semua jenis')} />
              ) : rows.map((application) => (
                <tr key={application.id} className="hover:bg-surface-muted-super-admin">
                  <td className="whitespace-nowrap px-4 py-3 font-semibold">{application.id}</td>
                  <td className="px-4 py-3">{application.childName}</td>
                  <td className="px-4 py-3">{application.type}</td>
                  <td className="px-4 py-3">{application.unit} · {application.grade}</td>
                  <td className="px-4 py-3">{application.offering}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs">{formatDateTime(application.submittedAt)}</td>
                  <td className="px-4 py-3"><Badge variant={application.status} size="md" shape="rounded">{application.status}</Badge></td>
                  <td className="px-4 py-3">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setSelectedId(application.id)}
                      aria-label={`Lihat detail ${application.id}`}
                      className="text-primary-admin-institusi hover:bg-info-surface"
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <ApplicationDetailDrawer
        application={selected}
        invoice={selectedInvoice}
        canVerify={canVerify}
        canCorrect={canCorrect}
        canReject={canReject}
        canVerifyApplication={canVerifyApplication}
        actionType={actionType}
        actionNote={actionNote}
        setActionNote={setActionNote}
        onVerifyDocument={verifyDocument}
        onMarkDocumentReceived={markDocumentReceived}
        onRecordCorrectionReceived={recordCorrectionReceived}
        onVerifyApplication={verifyApplication}
        onSelectAction={selectAction}
        onSaveNoteAction={saveNoteAction}
        onClose={() => { setSelectedId(''); setActionType(''); setActionNote(''); }}
      />
    </div>
  );
}
