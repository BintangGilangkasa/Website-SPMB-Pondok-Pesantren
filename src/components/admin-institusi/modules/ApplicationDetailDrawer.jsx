import React from 'react';
import { Check } from 'lucide-react';
import { Alert, Badge, Button, DetailGrid, Drawer, Textarea } from '@/components/ui';
import { formatRupiah } from '@/utils/formatCurrency';
import { formatDateTime } from '@/utils/formatDate';

export default function ApplicationDetailDrawer({
  application,
  invoice,
  canVerify,
  canCorrect,
  canReject,
  canVerifyApplication,
  actionType,
  actionNote,
  setActionNote,
  onVerifyDocument,
  onMarkDocumentReceived,
  onRecordCorrectionReceived,
  onVerifyApplication,
  onSelectAction,
  onSaveNoteAction,
  onClose,
}) {
  if (!application) return null;

  const actionAllowed = actionType === 'correction' ? canCorrect : canReject;
  const hasIncompleteDocuments = application.documents.some((document) => document.status !== 'Terverifikasi');

  return (
    <Drawer
      isOpen
      onClose={onClose}
      title={application.childName}
      subtitle={`${application.id} · ${application.type} · ${application.unit} tingkat ${application.grade} · ${application.offering}`}
      footer={(
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
          {canVerify && application.status === 'Perlu Koreksi' && (
            <Button variant="secondary" size="lg" onClick={onRecordCorrectionReceived}>
              Data koreksi diterima
            </Button>
          )}
          {canVerify && (
            <Button
              variant="primary"
              size="lg"
              onClick={onVerifyApplication}
              disabled={!canVerifyApplication}
              title={hasIncompleteDocuments ? 'Verifikasi setiap dokumen wajib terlebih dahulu.' : undefined}
            >
              <Check className="h-4 w-4" aria-hidden="true" /> Verifikasi administrasi
            </Button>
          )}
          {canCorrect && ['Menunggu Verifikasi', 'Terverifikasi'].includes(application.status) && (
            <Button variant="outline-warning" size="lg" onClick={() => onSelectAction('correction')}>
              Minta koreksi
            </Button>
          )}
          {canReject && ['Menunggu Verifikasi', 'Perlu Koreksi'].includes(application.status) && (
            <Button variant="outline-danger" size="lg" onClick={() => onSelectAction('reject')}>
              Tolak administrasi
            </Button>
          )}
          <Button variant="secondary" size="lg" onClick={onClose}>
            Tutup
          </Button>
        </div>
      )}
    >
      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 className="text-sm font-bold">Status pengajuan</h3>
          <Badge variant={application.status} size="md" shape="rounded">{application.status}</Badge>
        </div>
        <DetailGrid
          variant="muted"
          columns={2}
          items={[
            { label: 'Tanggal dikirim', value: formatDateTime(application.submittedAt) },
            { label: 'ID anak', value: application.childId },
          ]}
        />
      </section>

      <section>
        <h3 className="mb-3 text-sm font-bold">Identitas dan formulir</h3>
        <DetailGrid
          variant="bordered"
          columns={2}
          items={[
            { label: 'Tanggal lahir', value: application.form.birthDate },
            { label: 'Jenis kelamin', value: application.form.gender },
            { label: 'Sekolah asal', value: application.form.school },
            { label: 'Nama ayah', value: application.form.father },
            { label: 'Nama ibu', value: application.form.mother },
            { label: 'Nomor wali', value: application.form.phone },
            { label: 'Alamat', value: application.form.address },
          ]}
        />
      </section>

      <section>
        <h3 className="mb-3 text-sm font-bold">Dokumen dan verifikasi</h3>
        <ul className="divide-y divide-border-super-admin rounded-lg border border-border-super-admin">
          {application.documents.map((document, index) => (
            <li key={document.name} className="flex flex-wrap items-center justify-between gap-3 p-3">
              <div>
                <p className="text-sm font-medium">{document.name}</p>
                <div className="mt-1">
                  <Badge variant={document.status} size="md" shape="rounded">{document.status}</Badge>
                </div>
              </div>
              {canVerify && document.status === 'Belum diunggah' && application.status === 'Perlu Koreksi' && (
                <Button variant="secondary" size="lg" onClick={() => onMarkDocumentReceived(index)} className="px-3 text-xs">
                  Catat unggahan diterima
                </Button>
              )}
              {canVerify && document.status !== 'Terverifikasi' && document.status !== 'Belum diunggah' && (
                <Button variant="secondary" size="lg" onClick={() => onVerifyDocument(index)} className="px-3 text-xs">
                  <Check className="h-4 w-4" aria-hidden="true" /> Verifikasi dokumen
                </Button>
              )}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted-super-admin">Dokumen belum diunggah tidak dapat diverifikasi. Status pembayaran hanya dibaca dari modul Pembayaran.</p>
      </section>

      <section>
        <h3 className="mb-3 text-sm font-bold">Status tagihan · baca-saja</h3>
        {invoice ? (
          <div className="flex items-center justify-between gap-3 rounded-lg border border-border-super-admin p-3">
            <div>
              <p className="text-sm font-medium">{invoice.type}</p>
              <p className="mt-1 text-xs text-muted-super-admin">{invoice.id} · {formatRupiah(invoice.amount)}</p>
            </div>
            <Badge variant={invoice.status} size="md" shape="rounded">{invoice.status}</Badge>
          </div>
        ) : (
          <p className="rounded-lg border border-border-super-admin p-3 text-sm text-muted-super-admin">Belum ada tagihan tercatat.</p>
        )}
      </section>

      {application.correctionNote && (
        <section>
          <h3 className="mb-2 text-sm font-bold">Catatan koreksi</h3>
          <Alert variant="warning" role="note">{application.correctionNote}</Alert>
        </section>
      )}

      <section>
        <h3 className="mb-3 text-sm font-bold">Riwayat status</h3>
        <ol className="space-y-3 border-l border-border-super-admin pl-4">
          {application.history.map((item, index) => (
            <li key={`${item.date}-${index}`} className="relative">
              <span aria-hidden="true" className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-primary-admin-institusi" />
              <p className="text-sm">{item.label}</p>
              <time className="mt-1 block text-xs text-muted-super-admin">{item.date}</time>
            </li>
          ))}
        </ol>
      </section>

      {actionType && actionAllowed && (
        <section className="space-y-3 rounded-lg border border-warning-border bg-warning-surface p-4">
          <Textarea
            id="application-action-note"
            label={actionType === 'correction' ? 'Alasan atau catatan koreksi wajib diisi' : 'Alasan penolakan administrasi wajib diisi'}
            value={actionNote}
            onChange={(event) => setActionNote(event.target.value)}
            rows={3}
            required
            variant="admin"
          />
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" size="lg" onClick={onSaveNoteAction} disabled={!actionNote.trim()}>
              Simpan catatan
            </Button>
            <Button variant="secondary" size="lg" onClick={() => onSelectAction('')}>
              Batal
            </Button>
          </div>
        </section>
      )}
    </Drawer>
  );
}
