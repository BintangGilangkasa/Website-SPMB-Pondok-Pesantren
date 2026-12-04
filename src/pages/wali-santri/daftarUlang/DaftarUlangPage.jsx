import { useState } from 'react';
import { ArrowRight, CircleAlert, FileCheck2, FileUp, WalletCards } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert, Badge, Button, DetailGrid, EmptyState, PageHeader, Select, StatCard, Stepper } from '@/components/ui';
import { initialAdmissionWorkspace } from '@/data/admissionWorkspace';
import { RE_REGISTRATION_DOCUMENTS, SANTRI_PORTAL } from '@/data/santriPortalData';
import { landingPageData } from '@/data/landingPageData';
import { formatRupiah } from '@/utils/formatCurrency';
import { formatDate } from '@/utils/formatDate';

const acceptedApplications = initialAdmissionWorkspace.applications.filter((application) => {
  const result = initialAdmissionWorkspace.results[application.id];
  return result?.published && result.decision === 'Diterima';
});

const entries = acceptedApplications.map((application) => ({
  application,
  registration: initialAdmissionWorkspace.reRegistrations.find((item) => item.applicationId === application.id),
  invoice: initialAdmissionWorkspace.invoices.find((item) => (
    item.applicationId === application.id && item.type === 'Biaya daftar ulang'
  )),
}));

const acceptedDocumentStatuses = new Set(['Lengkap', 'Terverifikasi', 'Menunggu pemeriksaan']);
const acceptedFileTypes = new Set(['application/pdf', 'image/jpeg', 'image/png']);

export default function DaftarUlangPage() {
  const [selectedApplicationId, setSelectedApplicationId] = useState(entries[0]?.application.id || '');
  const [fileNames, setFileNames] = useState({});
  const [submittedApplicationIds, setSubmittedApplicationIds] = useState(() => new Set(
    entries
      .filter(({ registration }) => ['Dalam Verifikasi', 'Selesai'].includes(registration?.status))
      .map(({ application }) => application.id),
  ));
  const [notice, setNotice] = useState(null);
  const entry = entries.find(({ application }) => application.id === selectedApplicationId);
  const pendingActionCount = entries.filter(({ application: item, registration }) => {
    const status = submittedApplicationIds.has(item.id) ? 'Dalam Verifikasi' : registration?.status;
    return ['Belum Dimulai', 'Menunggu Dokumen', 'Perlu Koreksi'].includes(status);
  }).length;

  if (!entries.length) {
    return (
      <div className="mx-auto max-w-7xl space-y-5">
        <PageHeader variant="portal" title="Daftar Ulang" description="Lengkapi persyaratan setelah hasil seleksi diterbitkan." />
        <EmptyState
          title="Belum ada peserta yang perlu daftar ulang"
          description="Daftar ulang tersedia untuk calon santri yang hasil seleksinya sudah diumumkan sebagai diterima."
          action={(
            <Button as={Link} to="/wali-santri/seleksi-pengumuman" variant="primary" size="lg">
              Lihat hasil seleksi <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        />
      </div>
    );
  }

  const application = entry.application;
  const registration = entry.registration || {
    status: 'Belum Dimulai',
    paymentStatus: 'Menunggu Pembayaran',
    documents: RE_REGISTRATION_DOCUMENTS.map((name) => ({ name, status: 'Belum diunggah' })),
    note: '',
    dueDate: '',
  };
  const invoice = entry.invoice;
  const isSubmitted = submittedApplicationIds.has(application.id);
  const registrationStatus = isSubmitted ? 'Dalam Verifikasi' : registration.status;
  const isEditable = !['Dalam Verifikasi', 'Selesai'].includes(registrationStatus);
  const documents = RE_REGISTRATION_DOCUMENTS.map((name) => {
    const document = registration.documents?.find((item) => item.name === name) || { name, status: 'Belum diunggah' };
    const fileName = fileNames[application.id]?.[name] || '';
    const status = fileName
      ? isSubmitted ? 'Menunggu pemeriksaan' : 'Siap dikirim'
      : document.status;
    return { ...document, fileName, status };
  });
  const allDocumentsReady = documents.length > 0 && documents.every((document) => (
    Boolean(document.fileName) || acceptedDocumentStatuses.has(document.status)
  ));
  const paymentStatus = invoice?.status || registration.paymentStatus || 'Menunggu Pembayaran';
  const isPaymentComplete = paymentStatus === 'Lunas';
  const canSubmit = isEditable && allDocumentsReady;

  const handleFileChange = (event, documentName) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!acceptedFileTypes.has(file.type)) {
      setNotice({ type: 'error', text: 'Pilih berkas PDF, JPG, atau PNG.' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setNotice({ type: 'error', text: 'Ukuran berkas maksimal 5 MB.' });
      return;
    }
    setFileNames((current) => ({
      ...current,
      [application.id]: { ...current[application.id], [documentName]: file.name },
    }));
    setNotice({ type: 'success', text: `${file.name} siap ditambahkan ke simulasi pengajuan.` });
  };

  const handleSubmitDocuments = () => {
    if (!canSubmit) return;
    setSubmittedApplicationIds((current) => new Set([...current, application.id]));
    setNotice({ type: 'success', text: 'Berkas ditandai terkirim pada pratinjau lokal dan menunggu pemeriksaan.' });
  };

  const reRegSteps = [
    {
      label: 'Hasil diterima',
      description: 'Keputusan seleksi sudah diterbitkan.',
      status: 'complete',
    },
    {
      label: 'Pembayaran',
      description: paymentStatus,
      status: isPaymentComplete ? 'complete' : 'active',
    },
    {
      label: 'Dokumen',
      description: allDocumentsReady ? 'Persyaratan tersedia.' : 'Masih ada dokumen yang perlu dilengkapi.',
      status: allDocumentsReady ? 'complete' : 'active',
    },
    {
      label: 'Pemeriksaan',
      description: registrationStatus === 'Selesai'
        ? 'Daftar ulang selesai.'
        : isSubmitted || registrationStatus === 'Dalam Verifikasi'
          ? 'Berkas menunggu pesantren.'
          : 'Menunggu pengiriman berkas.',
      status: registrationStatus === 'Selesai'
        ? 'complete'
        : isSubmitted || registrationStatus === 'Dalam Verifikasi'
          ? 'active'
          : 'pending',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-10">
      <PageHeader
        variant="portal"
        title="Daftar Ulang"
        description="Lihat status pembayaran, lengkapi dokumen, dan pantau pemeriksaan pesantren setelah calon santri diterima."
      />

      <Alert variant="info" role="status">
        Data merupakan contoh pratinjau. Pemilihan berkas dan pengiriman hanya mengubah tampilan selama halaman ini dibuka.
      </Alert>

      <section aria-label="Ringkasan daftar ulang" className="grid gap-3 sm:grid-cols-2">
        <StatCard
          label="Calon santri diterima"
          value={entries.length}
          description="Hasil seleksi yang sudah diterbitkan."
        />
        <StatCard
          label="Perlu dilengkapi"
          value={pendingActionCount}
          description="Berkas yang belum masuk tahap pemeriksaan."
        />
      </section>

      {entries.length > 1 && (
        <section className="space-y-4 rounded-xl border border-border-super-admin bg-surface-super-admin p-4">
          <Select
            id="rereg-application"
            label="Calon santri"
            variant="portal"
            value={selectedApplicationId}
            onChange={(event) => { setSelectedApplicationId(event.target.value); setNotice(null); }}
            labelClassName="text-xs text-muted-super-admin"
            className="font-semibold text-ink-super-admin sm:max-w-xl"
          >
            {entries.map(({ application: item }) => (
              <option key={item.id} value={item.id}>{item.childName} · {item.id}</option>
            ))}
          </Select>
          <DetailGrid
            variant="paper"
            columns={4}
            items={[
              { label: 'Calon santri', value: application.childName },
              { label: 'Nomor pengajuan', value: application.id },
              { label: 'Pesantren', value: landingPageData.institution.name },
              { label: 'Periode', value: SANTRI_PORTAL.period },
            ]}
          />
        </section>
      )}

      <section className="rounded-2xl border border-border-super-admin bg-surface-super-admin p-4 sm:p-5" aria-labelledby="rereg-progress-title">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-muted-super-admin">STATUS DAFTAR ULANG</p>
            <h2 id="rereg-progress-title" className="mt-1 text-lg font-bold text-ink-super-admin">{application.childName}</h2>
            <p className="mt-1 text-sm text-muted-super-admin">{application.offering} · batas waktu {formatDate(registration.dueDate)}</p>
          </div>
          <Badge variant={registrationStatus}>{registrationStatus}</Badge>
        </div>

        <Stepper
          steps={reRegSteps}
          ariaLabel="Tahapan daftar ulang"
          variant="numbered"
          columns={4}
          className="mt-5"
        />
      </section>

      {notice && (
        <Alert
          variant={notice.type === 'error' ? 'error' : 'success'}
          role={notice.type === 'error' ? 'alert' : 'status'}
          message={notice.text}
        />
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <section aria-labelledby="rereg-documents-title" className="rounded-2xl border border-border-super-admin bg-surface-super-admin p-4 sm:p-5">
          <div className="flex items-start gap-3 border-b border-border-super-admin pb-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-info-surface text-info-foreground"><FileCheck2 className="h-4 w-4" aria-hidden="true" /></span>
            <div>
              <h2 id="rereg-documents-title" className="text-base font-bold text-ink-super-admin">Persyaratan dokumen</h2>
              <p className="mt-1 text-sm leading-5 text-muted-super-admin">Siapkan berkas yang diminta sebelum mengirim pengajuan daftar ulang.</p>
            </div>
          </div>

          <ul className="mt-4 space-y-3">
            {documents.map((document, index) => {
              const inputId = `rereg-document-${application.id}-${index}`;
              return (
                <li key={document.name} className="flex flex-col gap-3 rounded-xl border border-border-super-admin bg-white p-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink-super-admin">{document.name}</p>
                    <p className="mt-1 break-all text-xs text-muted-super-admin">{document.fileName || (acceptedDocumentStatuses.has(document.status) ? 'Berkas sudah diserahkan' : 'Belum ada berkas dipilih')}</p>
                    {document.note && <p className="mt-1 text-xs leading-5 text-warning-foreground">{document.note}</p>}
                  </div>
                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <Badge variant={document.status}>{document.status}</Badge>
                    {isEditable && !acceptedDocumentStatuses.has(document.status) && (
                      <label htmlFor={inputId} className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border-super-admin px-3 text-xs font-semibold text-ink-super-admin hover:bg-surface-muted-super-admin focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary-portal-santri">
                        <FileUp className="h-4 w-4" aria-hidden="true" /> Pilih berkas
                        <input
                          id={inputId}
                          type="file"
                          accept=".pdf,image/jpeg,image/png"
                          className="sr-only"
                          onChange={(event) => handleFileChange(event, document.name)}
                        />
                      </label>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          {registration.note && (
            <Alert variant="warning" icon={CircleAlert} className="mt-4">
              {registration.note}
            </Alert>
          )}

          <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-super-admin">PDF, JPG, atau PNG. Maksimal 5 MB per berkas.</p>
            {isEditable && (
              <Button
                variant="primary"
                size="lg"
                onClick={handleSubmitDocuments}
                disabled={!canSubmit}
              >
                Kirim berkas daftar ulang <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        </section>

        <aside className="space-y-4">
          <section aria-labelledby="rereg-payment-title" className="rounded-2xl border border-border-super-admin bg-surface-super-admin p-4 sm:p-5">
            <div className="flex items-center gap-3 border-b border-border-super-admin pb-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-info-surface text-info-foreground"><WalletCards className="h-4 w-4" aria-hidden="true" /></span>
              <div>
                <h2 id="rereg-payment-title" className="text-base font-bold text-ink-super-admin">Tagihan daftar ulang</h2>
                <p className="mt-1 text-xs text-muted-super-admin">Status pembayaran dari data simulasi.</p>
              </div>
            </div>
            {invoice ? (
              <dl className="mt-4 space-y-3">
                <div className="flex items-start justify-between gap-3"><dt className="text-xs text-muted-super-admin">Nominal</dt><dd className="text-right text-sm font-bold text-ink-super-admin">{formatRupiah(invoice.amount)}</dd></div>
                <div className="flex items-start justify-between gap-3"><dt className="text-xs text-muted-super-admin">Jatuh tempo</dt><dd className="text-right text-xs font-semibold text-ink-super-admin">{formatDate(invoice.dueDate)}</dd></div>
                <div className="flex items-start justify-between gap-3"><dt className="text-xs text-muted-super-admin">Metode</dt><dd className="text-right text-xs font-semibold text-ink-super-admin">{invoice.method || 'Belum dipilih'}</dd></div>
                <div className="flex items-center justify-between gap-3 border-t border-border-super-admin pt-3"><dt className="text-xs text-muted-super-admin">Status pembayaran</dt><dd><Badge variant={paymentStatus}>{paymentStatus}</Badge></dd></div>
              </dl>
            ) : (
              <p className="mt-4 rounded-lg bg-surface-muted-super-admin p-3 text-sm leading-5 text-muted-super-admin">Tagihan daftar ulang belum tersedia.</p>
            )}
          </section>

          <section className="rounded-2xl border border-border-super-admin bg-surface-super-admin p-4 sm:p-5">
            <h2 className="text-sm font-bold text-ink-super-admin">Langkah berikutnya</h2>
            <p className="mt-2 text-sm leading-6 text-muted-super-admin">
              {registrationStatus === 'Selesai'
                ? 'Daftar ulang calon santri ini sudah selesai.'
                : isSubmitted || registrationStatus === 'Dalam Verifikasi'
                  ? 'Pesantren sedang memeriksa berkas. Pantau status untuk melihat pembaruan.'
                  : 'Lengkapi dokumen yang belum tersedia, lalu kirim berkas untuk pemeriksaan.'}
            </p>
            <Link to="/wali-santri/seleksi-pengumuman" className="mt-3 inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-primary-portal-santri hover:bg-surface-accent-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri">
              Kembali ke hasil seleksi <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
