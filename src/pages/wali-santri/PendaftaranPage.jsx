import { useMemo, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, Check, CheckCircle2, ClipboardList, FileText, GraduationCap, Save, Send, UserRound, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { usePublishedLandingPage } from '@/hooks/usePublishedLandingPage';
import { SANTRI_PORTAL, APPLICATION_DOCUMENTS } from '@/data/santriPortalData';
import PortalField from '@/components/santri/PortalField';
import PortalFileUpload from '@/components/santri/PortalFileUpload';
import PortalPageHeading from '@/components/santri/PortalPageHeading';
import { getGuardianId, savePortalChild, savePortalDraft, submitPortalApplication } from '@/services/santriPortalService';
import { loadAdmissionWorkspace } from '@/services/admissionWorkspaceService';
import { getLandingPageTenantId } from '@/utils/landingPageStorage';
import { formatPortalCurrency, formatPortalDateTime } from '@/utils/portalFormatters';

const STEPS = [
  { label: 'Data santri', mobileLabel: 'Data', icon: UserRound },
  { label: 'Program & wali', mobileLabel: 'Pilihan', icon: GraduationCap },
  { label: 'Berkas', mobileLabel: 'Berkas', icon: FileText },
];

function isOpenOffering(offering) {
  const status = String(offering?.status || '').trim().toLowerCase();
  return !status || ['buka', 'dibuka', 'open', 'available'].includes(status);
}

function applicationDocuments(pageData, type) {
  const configured = (pageData.requirements?.documents || [])
    .filter((document) => document?.name)
    .map((document) => ({ name: document.name, required: document.isRequired !== false }));
  const defaults = (APPLICATION_DOCUMENTS[type] || []).map((name) => ({ name, required: true }));
  const documents = configured.length ? configured : defaults;

  if (type === 'TRANSFER' && !documents.some((document) => /surat pindah/i.test(document.name))) {
    documents.push({ name: 'Surat pindah dari sekolah asal', required: true });
  }

  return documents;
}

function readGuardianApplications(scope) {
  if (!scope.guardianId) return { applications: [], draft: null, child: null };

  const workspace = loadAdmissionWorkspace(scope.tenantId);
  const applications = workspace.applications
    .filter((application) => application.tenantId === scope.tenantId && application.guardianId === scope.guardianId)
    .sort((left, right) => new Date(right.updatedAt || right.submittedAt || 0) - new Date(left.updatedAt || left.submittedAt || 0));
  const draft = applications.find((application) => ['Draft', 'Perlu Koreksi'].includes(application.status)) || null;
  const child = draft && workspace.children.find((item) => (
    item.id === draft.childId && item.tenantId === scope.tenantId && item.guardianId === scope.guardianId
  ));

  return { applications, draft, child: child || null };
}

function getInitialForm(draft, child, programs, offerings, email) {
  const form = draft?.form || {};
  return {
    type: draft?.type || 'NEW',
    childName: draft?.childName || child?.name || '',
    gender: form.gender || child?.gender || '',
    birthDate: form.birthDate || child?.birthDate || '',
    school: form.school || child?.school || '',
    grade: form.grade || draft?.grade || child?.grade || '',
    programId: form.programId || programs[0]?.id || '',
    offeringId: draft?.offeringId || offerings[0]?.id || '',
    fatherName: form.father || child?.father || '',
    motherName: form.mother || child?.mother || '',
    phone: form.phone || child?.phone || '',
    email: form.email || child?.email || email || '',
    address: form.address || child?.address || '',
  };
}

function FormSection({ title, description, children }) {
  return (
    <section className="space-y-4 border-b border-border-super-admin pb-6 last:border-0 last:pb-0">
      <div>
        <h2 className="text-base font-bold text-ink-super-admin">{title}</h2>
        {description && <p className="mt-1 text-sm leading-5 text-muted-super-admin">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function StepProgress({ currentStep }) {
  return (
    <ol aria-label="Tahap formulir pendaftaran" className="grid grid-cols-3 gap-2">
      {STEPS.map(({ label, mobileLabel, icon: Icon }, index) => {
        const stepNumber = index + 1;
        const isCurrent = currentStep === index;
        const isComplete = currentStep > index;

        return (
          <li key={label} aria-current={isCurrent ? 'step' : undefined} className="min-w-0">
            <div className={`flex min-h-12 items-center gap-2 rounded-xl border px-2.5 py-2 sm:px-3 ${isCurrent ? 'border-info-border bg-info-surface text-info-foreground' : isComplete ? 'border-success-border bg-success-surface text-success-foreground' : 'border-border-super-admin bg-surface-muted-super-admin text-muted-super-admin'}`}>
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white">
                {isComplete ? <Check className="h-4 w-4" aria-hidden="true" /> : <Icon className="h-4 w-4" aria-hidden="true" />}
              </span>
              <span className="min-w-0">
                <span className="block text-[9px] font-semibold uppercase tracking-wide sm:text-[10px]">Tahap {stepNumber}</span>
                <span className="block truncate text-[10px] font-bold sm:hidden">{mobileLabel}</span>
                <span className="hidden truncate text-xs font-bold sm:block">{label}</span>
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function ApplicationStatus({ application, onContinue }) {
  const statusTone = application.status === 'Terverifikasi'
    ? 'border-success-border bg-success-surface text-success-foreground'
    : application.status === 'Perlu Koreksi'
      ? 'border-warning-border bg-warning-surface text-warning-foreground'
      : 'border-info-border bg-info-surface text-info-foreground';

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-border-super-admin bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="wrap-break-word text-sm font-bold text-ink-super-admin">{application.childName}</p>
        <p className="mt-1 text-xs text-muted-super-admin">{application.id} · {application.offering}</p>
        {application.submittedAt && <p className="mt-1 text-[11px] text-muted-super-admin">Dikirim {formatPortalDateTime(application.submittedAt)}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`inline-flex min-h-8 w-fit items-center rounded-full border px-3 text-xs font-semibold ${statusTone}`}>{application.status}</span>
        {onContinue && <button type="button" onClick={onContinue} className="inline-flex min-h-11 items-center rounded-lg px-2 text-xs font-semibold text-primary-portal-santri hover:bg-surface-accent-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri">Lanjutkan</button>}
      </div>
    </article>
  );
}

export default function PendaftaranPage() {
  const { user } = useAuth();
  const { pageData, isLoading: isPageLoading, loadFailed } = usePublishedLandingPage();
  const institution = pageData.institution || SANTRI_PORTAL.institution;
  const tenantId = getLandingPageTenantId(user?.tenant || user?.tenantId || pageData.tenantId || SANTRI_PORTAL.tenantId);
  const guardianId = getGuardianId(user);
  const programs = useMemo(() => pageData.educationList || [], [pageData.educationList]);
  const offerings = useMemo(() => (
    pageData.features?.offerings === false
      ? []
      : (pageData.offerings || []).filter(isOpenOffering)
  ), [pageData.features?.offerings, pageData.offerings]);
  const fees = pageData.requirements?.fees;
  const registrationFee = useMemo(() => {
    const configuredFee = fees?.find((fee) => /pendaftaran/i.test(fee.category || ''));
    if (
      !configuredFee
      || configuredFee.amount === ''
      || configuredFee.amount === null
      || configuredFee.amount === undefined
      || !Number.isFinite(Number(configuredFee.amount))
      || Number(configuredFee.amount) < 0
    ) return null;
    return { ...configuredFee, amount: Number(configuredFee.amount) };
  }, [fees]);
  const formScope = useMemo(() => {
    const requiredDocumentsByType = {};
    const applicationDocumentsByType = {};
    ['NEW', 'TRANSFER'].forEach((type) => {
      const documents = applicationDocuments(pageData, type);
      requiredDocumentsByType[type] = documents.filter((document) => document.required).map((document) => document.name);
      applicationDocumentsByType[type] = documents.map((document) => document.name);
    });

    return {
      tenantId,
      guardianId,
      period: institution.period || SANTRI_PORTAL.period,
      formVersion: `${institution.period || SANTRI_PORTAL.period}-v1`,
      offerings,
      requiredApplicationDocuments: requiredDocumentsByType,
      applicationDocuments: applicationDocumentsByType,
      registrationFee,
    };
  }, [tenantId, guardianId, institution.period, offerings, pageData, registrationFee]);
  const saved = useMemo(() => readGuardianApplications(formScope), [formScope]);
  const [formData, setFormData] = useState(() => getInitialForm(saved.draft, saved.child, programs, offerings, user?.email));
  const [documents, setDocuments] = useState(() => saved.draft?.documents || []);
  const [applicationId, setApplicationId] = useState(() => saved.draft?.id || '');
  const [childId, setChildId] = useState(() => saved.draft?.childId || '');
  const [currentStep, setCurrentStep] = useState(() => saved.draft ? 2 : 0);
  const [applications, setApplications] = useState(saved.applications);
  const [fieldErrors, setFieldErrors] = useState({});
  const [pageError, setPageError] = useState('');
  const [notice, setNotice] = useState('');
  const [successApplication, setSuccessApplication] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const programId = programs.some((program) => program.id === formData.programId) ? formData.programId : programs[0]?.id || '';
  const offeringId = offerings.some((offering) => offering.id === formData.offeringId) ? formData.offeringId : offerings[0]?.id || '';
  const selectedProgram = programs.find((program) => program.id === programId);
  const selectedOffering = offerings.find((offering) => offering.id === offeringId);
  const configuredDocuments = applicationDocuments(pageData, formData.type);
  const requiredDocuments = configuredDocuments.filter((document) => document.required);
  const uploadedRequiredCount = requiredDocuments.filter((document) => documents.some((item) => item.name === document.name && item.fileKey)).length;
  const activeDraft = applications.find((application) => application.id === applicationId && ['Draft', 'Perlu Koreksi'].includes(application.status));
  const updateField = (name, value) => {
    setFormData((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: '' }));
    setPageError('');
    setNotice('');
    setSuccessApplication(null);
  };

  const validateStep = (step) => {
    const nextErrors = {};
    if (step === 0) {
      if (!formData.childName.trim()) nextErrors.childName = 'Nama lengkap calon santri wajib diisi.';
      if (!formData.gender) nextErrors.gender = 'Pilih jenis kelamin calon santri.';
      if (!formData.birthDate) nextErrors.birthDate = 'Tanggal lahir wajib diisi.';
      if (!formData.school.trim()) nextErrors.school = 'Nama sekolah asal wajib diisi.';
    }
    if (step === 1) {
      if (!programId || !selectedProgram) nextErrors.programId = 'Pilih program pendidikan.';
      if (!offeringId || !selectedOffering) nextErrors.offeringId = 'Pilih jalur pendaftaran yang masih dibuka.';
      if (!formData.grade.trim()) nextErrors.grade = 'Kelas tujuan wajib diisi.';
      if (!formData.fatherName.trim()) nextErrors.fatherName = 'Nama orang tua atau wali wajib diisi.';
      if (!formData.phone.trim()) nextErrors.phone = 'Nomor WhatsApp aktif wajib diisi.';
      if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) nextErrors.email = 'Masukkan alamat email yang valid.';
      if (!formData.address.trim()) nextErrors.address = 'Alamat domisili wajib diisi.';
    }

    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const draftValues = (nextChildId, nextDocuments = documents) => ({
    id: applicationId || undefined,
    childId: nextChildId,
    type: formData.type,
    unit: selectedProgram?.name || '',
    grade: formData.grade.trim(),
    offeringId,
    documents: nextDocuments,
    form: {
      birthDate: formData.birthDate,
      gender: formData.gender,
      school: formData.school.trim(),
      father: formData.fatherName.trim(),
      mother: formData.motherName.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      address: formData.address.trim(),
      grade: formData.grade.trim(),
      programId,
      programName: selectedProgram?.name || '',
    },
  });

  const persistDraft = () => {
    if (!guardianId) return { ok: false, error: 'Sesi akun wali belum memiliki identitas. Keluar lalu masuk kembali.' };

    const savedChild = savePortalChild(formScope, {
      name: formData.childName.trim(),
      gender: formData.gender,
      birthDate: formData.birthDate,
      school: formData.school.trim(),
      grade: formData.grade.trim(),
      unit: selectedProgram?.name || '',
      father: formData.fatherName.trim(),
      mother: formData.motherName.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      address: formData.address.trim(),
    }, childId);
    if (!savedChild.ok) return savedChild;

    const storedDraft = applicationId && loadAdmissionWorkspace(tenantId).applications.find((application) => (
      application.id === applicationId && application.guardianId === guardianId
    ));
    const latestDocuments = storedDraft?.documents || documents;
    const result = savePortalDraft(formScope, draftValues(savedChild.record.id, latestDocuments));
    if (!result.ok) return result;

    setChildId(savedChild.record.id);
    setApplicationId(result.record.id);
    setDocuments(result.record.documents);
    setApplications(readGuardianApplications(formScope).applications);
    return result;
  };

  const handleContinue = () => {
    if (!validateStep(currentStep)) return;

    if (currentStep === 1) {
      setIsSaving(true);
      setPageError('');
      const result = persistDraft();
      setIsSaving(false);
      if (!result.ok) {
        setPageError(result.error || 'Draft belum dapat disimpan. Periksa kembali data pendaftaran.');
        return;
      }
      setNotice('Draft tersimpan di perangkat ini. Berkas dapat dilanjutkan kapan saja dari akun wali yang sama.');
    }

    setCurrentStep((step) => Math.min(step + 1, STEPS.length - 1));
  };

  const handleSaveDraft = () => {
    if (!formData.childName.trim()) {
      setFieldErrors((current) => ({ ...current, childName: 'Isi nama calon santri sebelum menyimpan draft.' }));
      setCurrentStep(0);
      return;
    }

    setIsSaving(true);
    setPageError('');
    const result = persistDraft();
    setIsSaving(false);
    if (!result.ok) {
      setPageError(result.error || 'Draft belum dapat disimpan. Periksa data dan jalur pendaftaran.');
      return;
    }
    setNotice('Draft pendaftaran tersimpan di perangkat ini.');
  };

  const handleDocumentUploaded = (uploadedDocument) => {
    const storedDraft = loadAdmissionWorkspace(tenantId).applications.find((application) => (
      application.id === applicationId && application.guardianId === guardianId
    ));
    const currentDocuments = storedDraft?.documents || documents;
    const nextDocuments = [
      ...currentDocuments.filter((document) => document.name !== uploadedDocument.name),
      uploadedDocument,
    ];
    const result = savePortalDraft(formScope, draftValues(childId, nextDocuments));
    if (!result.ok) return result;

    setDocuments(result.record.documents);
    setApplications(readGuardianApplications(formScope).applications);
    setPageError('');
    setNotice('Berkas tersimpan di perangkat ini.');
    return { ok: true };
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setPageError('');
    setNotice('');

    if (!validateStep(0)) {
      setCurrentStep(0);
      return;
    }
    if (!validateStep(1)) {
      setCurrentStep(1);
      return;
    }

    const missingDocument = requiredDocuments.find((document) => (
      !documents.some((item) => item.name === document.name && item.fileKey)
    ));
    if (missingDocument) {
      setPageError(`Unggah berkas wajib: ${missingDocument.name}.`);
      return;
    }
    if (!formData.acceptedTerms) {
      setPageError('Setujui pernyataan kebenaran data sebelum mengirim pendaftaran.');
      return;
    }

    setIsSaving(true);
    const draft = persistDraft();
    if (!draft.ok) {
      setIsSaving(false);
      setPageError(draft.error || 'Draft pendaftaran belum dapat disimpan.');
      return;
    }

    const result = submitPortalApplication(formScope, draft.record.id);
    setIsSaving(false);
    if (!result.ok) {
      setPageError(result.error || 'Pendaftaran belum dapat dikirim. Periksa kembali data dan berkas.');
      return;
    }

    setSuccessApplication(result.record);
    setApplications(readGuardianApplications(formScope).applications);
    setNotice('Pendaftaran berhasil dikirim dan menunggu pemeriksaan pesantren.');
  };

  const startNewApplication = () => {
    setFormData(getInitialForm(null, null, programs, offerings, user?.email));
    setDocuments([]);
    setApplicationId('');
    setChildId('');
    setCurrentStep(0);
    setSuccessApplication(null);
    setPageError('');
    setNotice('');
    setFieldErrors({});
  };

  const resumeDraft = (application) => {
    const workspace = loadAdmissionWorkspace(tenantId);
    const child = workspace.children.find((item) => (
      item.id === application.childId && item.tenantId === tenantId && item.guardianId === guardianId
    ));
    setFormData(getInitialForm(application, child, programs, offerings, user?.email));
    setDocuments(application.documents || []);
    setApplicationId(application.id);
    setChildId(application.childId);
    setCurrentStep(2);
    setSuccessApplication(null);
    setFieldErrors({});
    setPageError('');
    setNotice('');
  };

  if (isPageLoading) {
    return <div role="status" className="rounded-2xl border border-border-super-admin bg-surface-super-admin p-6 text-sm text-muted-super-admin">Memuat ketentuan pendaftaran instansi...</div>;
  }

  if (loadFailed) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-warning-border bg-warning-surface p-5 sm:p-7" role="alert">
        <h1 className="text-lg font-bold text-ink-super-admin">Formulir belum dapat dimuat</h1>
        <p className="mt-2 text-sm leading-6 text-muted-super-admin">Informasi program dan persyaratan dari instansi belum berhasil dimuat. Coba muat ulang halaman sebelum mengirim pendaftaran.</p>
        <button type="button" onClick={() => window.location.reload()} className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-primary-portal-santri px-4 text-sm font-semibold text-white hover:bg-landing-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri">Muat ulang</button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <PortalPageHeading
        eyebrow={`PENDAFTARAN · ${institution.period || SANTRI_PORTAL.period}`}
        title="Pendaftaran santri"
        description={`Isi data calon santri, pilih program yang tersedia di ${institution.name}, lalu unggah persyaratan yang diminta.`}
        action={<Link to="/wali-santri/beranda" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-super-admin bg-white px-3 text-sm font-semibold text-ink-super-admin hover:bg-surface-muted-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Beranda</Link>}
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="min-w-0 space-y-5">
          <p role="note" className="rounded-xl border border-warning-border bg-warning-surface px-4 py-3 text-xs leading-5 text-warning-foreground">Mode lokal: data pengajuan dan berkas disimpan di browser ini. Data belum terkirim atau tersimpan di database instansi.</p>

          {applications.length > 0 && (
            <section aria-labelledby="application-history-title" className="space-y-3 rounded-2xl border border-border-super-admin bg-surface-super-admin p-4 sm:p-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-landing-brand">AKUN WALI</p>
                  <h2 id="application-history-title" className="mt-1 text-base font-bold text-ink-super-admin">Pengajuan saya</h2>
                </div>
                {!successApplication && <button type="button" onClick={startNewApplication} className="inline-flex min-h-11 items-center rounded-lg px-3 text-xs font-bold text-primary-portal-santri hover:bg-surface-accent-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri">Pendaftaran baru</button>}
              </div>
              <div className="space-y-2">
                {applications.slice(0, 3).map((application) => (
                  <ApplicationStatus
                    key={application.id}
                    application={application}
                    onContinue={['Draft', 'Perlu Koreksi'].includes(application.status) ? () => resumeDraft(application) : undefined}
                  />
                ))}
              </div>
            </section>
          )}

          {successApplication ? (
            <section role="status" aria-live="polite" className="rounded-2xl border border-success-border bg-success-surface p-5 sm:p-7">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-success-foreground" aria-hidden="true" />
                <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wide text-success-foreground">Pengajuan tersimpan</p>
                  <h2 className="mt-1 text-lg font-bold text-ink-super-admin">{successApplication.childName}</h2>
                  <p className="mt-2 text-sm leading-6 text-muted-super-admin">Nomor pengajuan <span className="font-bold text-ink-super-admin">{successApplication.id}</span>. Data ini masih tersimpan di browser dan belum terlihat oleh pihak pesantren.</p>
                  <p className="mt-3 text-sm font-semibold text-ink-super-admin">Biaya pendaftaran simulasi: {formatPortalCurrency(registrationFee?.amount ?? 0)}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" onClick={startNewApplication} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary-portal-santri px-4 text-sm font-semibold text-white hover:bg-landing-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri">Daftarkan anak lain <ArrowRight className="h-4 w-4" aria-hidden="true" /></button>
                    <Link to="/wali-santri/beranda" className="inline-flex min-h-11 items-center rounded-lg border border-success-border bg-white px-4 text-sm font-semibold text-ink-super-admin hover:bg-success-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri">Kembali ke beranda</Link>
                  </div>
                </div>
              </div>
            </section>
          ) : (
            <section className="space-y-5 rounded-2xl border border-border-super-admin bg-surface-super-admin p-4 shadow-sm sm:p-6 lg:p-7">
              <StepProgress currentStep={currentStep} />

              {pageError && <p role="alert" className="flex items-start gap-2 rounded-xl border border-error-border bg-error-surface px-4 py-3 text-sm leading-5 text-error-foreground"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{pageError}</p>}
              {notice && <p role="status" aria-live="polite" className="flex items-start gap-2 rounded-xl border border-info-border bg-info-surface px-4 py-3 text-sm leading-5 text-info-foreground"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{notice}</p>}
              {activeDraft && !successApplication && <p role="note" className="rounded-xl border border-warning-border bg-warning-surface px-4 py-3 text-xs leading-5 text-warning-foreground">Draft dari pengajuan {activeDraft.id} dibuka kembali. Lengkapi berkas atau perbarui data sebelum mengirim.</p>}

              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                {currentStep === 0 && (
                  <FormSection title="Data calon santri" description="Gunakan data sesuai dokumen resmi calon santri.">
                    <fieldset className="space-y-2">
                      <legend className="text-sm font-semibold text-ink-super-admin">Jenis pendaftaran <span aria-hidden="true">*</span></legend>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {[{ value: 'NEW', label: 'Santri baru', detail: 'Mendaftar dari jenjang awal.' }, { value: 'TRANSFER', label: 'Pindahan', detail: 'Melanjutkan dari sekolah atau pesantren lain.' }].map((option) => (
                          <label key={option.value} className={`flex min-h-16 cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors focus-within:ring-2 focus-within:ring-primary-portal-santri ${formData.type === option.value ? 'border-primary-portal-santri bg-info-surface' : 'border-border-super-admin hover:bg-surface-muted-super-admin'}`}>
                            <input type="radio" name="type" value={option.value} checked={formData.type === option.value} onChange={(event) => updateField('type', event.target.value)} className="mt-1 h-4 w-4 accent-primary-portal-santri" />
                            <span><span className="block text-sm font-bold text-ink-super-admin">{option.label}</span><span className="mt-1 block text-xs leading-5 text-muted-super-admin">{option.detail}</span></span>
                          </label>
                        ))}
                      </div>
                    </fieldset>

                    <div className="grid gap-4 md:grid-cols-2">
                      <PortalField id="child-name" name="childName" label="Nama lengkap calon santri" autoComplete="name" value={formData.childName} onChange={(event) => updateField('childName', event.target.value)} error={fieldErrors.childName} required />
                      <PortalField as="select" id="child-gender" name="gender" label="Jenis kelamin" value={formData.gender} onChange={(event) => updateField('gender', event.target.value)} error={fieldErrors.gender} required>
                        <option value="">Pilih jenis kelamin</option>
                        <option value="Laki-laki">Laki-laki</option>
                        <option value="Perempuan">Perempuan</option>
                      </PortalField>
                      <PortalField id="child-birth-date" name="birthDate" type="date" label="Tanggal lahir" value={formData.birthDate} onChange={(event) => updateField('birthDate', event.target.value)} error={fieldErrors.birthDate} required />
                      <PortalField id="child-school" name="school" label="Sekolah asal" value={formData.school} onChange={(event) => updateField('school', event.target.value)} error={fieldErrors.school} required />
                    </div>
                  </FormSection>
                )}

                {currentStep === 1 && (
                  <div className="space-y-6">
                    <FormSection title="Program dan jalur penerimaan" description="Pilihan mengikuti program serta jalur yang dibuka oleh instansi saat ini.">
                      <div className="grid gap-4 md:grid-cols-2">
                        <PortalField as="select" id="education-program" name="programId" label="Program pendidikan" value={programId} onChange={(event) => updateField('programId', event.target.value)} error={fieldErrors.programId} required>
                          <option value="">Pilih program pendidikan</option>
                          {programs.map((program) => <option key={program.id} value={program.id}>{program.name}</option>)}
                        </PortalField>
                        <PortalField as="select" id="admission-offering" name="offeringId" label="Jalur penerimaan" value={offeringId} onChange={(event) => updateField('offeringId', event.target.value)} error={fieldErrors.offeringId} required>
                          <option value="">Pilih jalur penerimaan</option>
                          {offerings.map((offering) => <option key={offering.id} value={offering.id}>{offering.title}</option>)}
                        </PortalField>
                        <PortalField id="target-grade" name="grade" label="Kelas tujuan" placeholder="Contoh: VII atau X" value={formData.grade} onChange={(event) => updateField('grade', event.target.value)} error={fieldErrors.grade} required />
                      </div>
                      {selectedOffering && <div className="rounded-xl border border-info-border bg-info-surface p-4">
                        <p className="text-[10px] font-bold uppercase tracking-wide text-info-foreground">Informasi jalur terpilih</p>
                        <h3 className="mt-1 text-sm font-bold text-ink-super-admin">{selectedOffering.title}</h3>
                        {selectedOffering.description && <p className="mt-1 text-xs leading-5 text-muted-super-admin">{selectedOffering.description}</p>}
                        <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-2">
                          <div><dt className="text-muted-super-admin">Pendaftaran</dt><dd className="mt-0.5 font-semibold text-ink-super-admin">{selectedOffering.openDate || 'Jadwal mengikuti pengumuman instansi'}{selectedOffering.closeDate ? ` – ${selectedOffering.closeDate}` : ''}</dd></div>
                          {selectedOffering.quota !== undefined && <div><dt className="text-muted-super-admin">Kuota tersedia</dt><dd className="mt-0.5 font-semibold text-ink-super-admin">{selectedOffering.quota}</dd></div>}
                        </dl>
                      </div>}
                      {!offerings.length && <p role="status" className="rounded-lg border border-warning-border bg-warning-surface p-3 text-sm leading-5 text-warning-foreground">Belum ada jalur penerimaan yang dibuka oleh instansi.</p>}
                    </FormSection>

                    <FormSection title="Data orang tua atau wali" description="Kontak ini digunakan panitia untuk konfirmasi pendaftaran.">
                      <div className="grid gap-4 md:grid-cols-2">
                        <PortalField id="father-name" name="fatherName" label="Nama orang tua atau wali" value={formData.fatherName} onChange={(event) => updateField('fatherName', event.target.value)} error={fieldErrors.fatherName} required />
                        <PortalField id="mother-name" name="motherName" label="Nama ibu" value={formData.motherName} onChange={(event) => updateField('motherName', event.target.value)} />
                        <PortalField id="guardian-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" label="Nomor WhatsApp aktif" placeholder="08xxxxxxxxxx" value={formData.phone} onChange={(event) => updateField('phone', event.target.value)} error={fieldErrors.phone} required />
                        <PortalField id="guardian-email" name="email" type="email" autoComplete="email" label="Email wali" value={formData.email} onChange={(event) => updateField('email', event.target.value)} error={fieldErrors.email} required />
                        <PortalField as="textarea" id="guardian-address" name="address" label="Alamat domisili" rows={3} className="md:col-span-2" value={formData.address} onChange={(event) => updateField('address', event.target.value)} error={fieldErrors.address} required />
                      </div>
                    </FormSection>

                    <label className="flex min-h-11 items-start gap-3 rounded-xl border border-border-super-admin p-3 text-sm leading-5 text-muted-super-admin focus-within:ring-2 focus-within:ring-primary-portal-santri">
                      <input type="checkbox" checked={formData.acceptedTerms || false} onChange={(event) => updateField('acceptedTerms', event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-primary-portal-santri" />
                      <span>Saya menyatakan data yang diisi benar dan bersedia dihubungi panitia terkait proses pendaftaran.</span>
                    </label>
                  </div>
                )}

                {currentStep === 2 && (
                  <div className="space-y-5">
                    <FormSection title="Berkas persyaratan" description="Unggah berkas yang ditetapkan oleh instansi. Format PDF, JPG, atau PNG dengan ukuran maksimal 5 MB.">
                      <div className="space-y-3">
                        {configuredDocuments.map((document) => {
                          const savedDocument = documents.find((item) => item.name === document.name);
                          const documentKey = document.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
                          return (
                            <PortalFileUpload
                              key={document.name}
                              label={document.name}
                              scopeKey={`${tenantId}:${guardianId}:${applicationId}`}
                              documentKey={documentKey}
                              file={savedDocument}
                              onUploaded={handleDocumentUploaded}
                              required={document.required}
                            />
                          );
                        })}
                      </div>
                    </FormSection>

                    <FormSection title="Tinjau data pendaftaran" description="Pastikan nama, program, dan jalur pendaftaran sudah sesuai sebelum dikirim.">
                      <dl className="grid gap-3 rounded-xl bg-surface-muted-super-admin p-4 text-sm sm:grid-cols-2">
                        <div><dt className="text-xs text-muted-super-admin">Calon santri</dt><dd className="mt-1 break-words font-semibold text-ink-super-admin">{formData.childName || 'Belum diisi'}</dd></div>
                        <div><dt className="text-xs text-muted-super-admin">Program</dt><dd className="mt-1 break-words font-semibold text-ink-super-admin">{selectedProgram?.name || 'Belum dipilih'}</dd></div>
                        <div><dt className="text-xs text-muted-super-admin">Jalur</dt><dd className="mt-1 break-words font-semibold text-ink-super-admin">{selectedOffering?.title || 'Belum dipilih'}</dd></div>
                        <div><dt className="text-xs text-muted-super-admin">Jenis</dt><dd className="mt-1 font-semibold text-ink-super-admin">{formData.type === 'TRANSFER' ? 'Pindahan' : 'Santri baru'}</dd></div>
                      </dl>
                      <label className="flex min-h-11 items-start gap-3 rounded-xl border border-border-super-admin p-3 text-sm leading-5 text-muted-super-admin focus-within:ring-2 focus-within:ring-primary-portal-santri">
                        <input type="checkbox" checked={formData.acceptedTerms || false} onChange={(event) => updateField('acceptedTerms', event.target.checked)} className="mt-0.5 h-4 w-4 shrink-0 accent-primary-portal-santri" />
                        <span>Saya menyatakan data yang diisi benar dan bersedia dihubungi panitia terkait proses pendaftaran.</span>
                      </label>
                    </FormSection>
                  </div>
                )}

                <div className="flex flex-col-reverse gap-2 border-t border-border-super-admin pt-5 sm:flex-row sm:items-center sm:justify-between">
                  {currentStep === 0 ? <span /> : <button type="button" onClick={() => setCurrentStep((step) => Math.max(step - 1, 0))} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border-super-admin px-4 text-sm font-semibold text-ink-super-admin hover:bg-surface-muted-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri"><ArrowLeft className="h-4 w-4" aria-hidden="true" /> Kembali</button>}

                  {currentStep < 2 ? (
                    <div className="flex flex-col gap-2 sm:flex-row">
                      {currentStep === 1 && <button type="button" onClick={handleSaveDraft} disabled={isSaving} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border-super-admin px-4 text-sm font-semibold text-ink-super-admin hover:bg-surface-muted-super-admin disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri"><Save className="h-4 w-4" aria-hidden="true" />{isSaving ? 'Menyimpan...' : 'Simpan draft'}</button>}
                      <button type="button" onClick={handleContinue} disabled={isSaving || (currentStep === 1 && !registrationFee)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary-portal-santri px-4 text-sm font-semibold text-white hover:bg-landing-brand-hover disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri">Lanjutkan <ArrowRight className="h-4 w-4" aria-hidden="true" /></button>
                    </div>
                  ) : (
                    <button type="submit" disabled={isSaving || !registrationFee || uploadedRequiredCount < requiredDocuments.length} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary-portal-santri px-4 text-sm font-semibold text-white hover:bg-landing-brand-hover disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri"><Send className="h-4 w-4" aria-hidden="true" />{isSaving ? 'Mengirim...' : 'Kirim pendaftaran'}</button>
                  )}
                </div>
              </form>
            </section>
          )}
        </div>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-border-super-admin bg-surface-super-admin p-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-info-surface text-info-foreground"><ClipboardList className="h-5 w-5" aria-hidden="true" /></span>
              <div>
                <p className="text-xs font-semibold text-muted-super-admin">INFORMASI INSTANSI</p>
                <h2 className="mt-0.5 text-sm font-bold text-ink-super-admin">{institution.name}</h2>
              </div>
            </div>
            <dl className="mt-4 divide-y divide-border-super-admin text-sm">
              <div className="flex justify-between gap-3 py-3"><dt className="text-muted-super-admin">Periode</dt><dd className="text-right font-semibold text-ink-super-admin">{institution.period || SANTRI_PORTAL.period}</dd></div>
              <div className="flex justify-between gap-3 py-3"><dt className="text-muted-super-admin">Program tersedia</dt><dd className="text-right font-semibold text-ink-super-admin">{programs.length}</dd></div>
              <div className="flex justify-between gap-3 py-3"><dt className="text-muted-super-admin">Jalur dibuka</dt><dd className="text-right font-semibold text-ink-super-admin">{offerings.length}</dd></div>
            </dl>
          </section>

          <section className="rounded-2xl border border-info-border bg-info-surface p-5">
            <div className="flex items-center gap-2 text-info-foreground"><Wallet className="h-4 w-4" aria-hidden="true" /><h2 className="text-sm font-bold">Biaya pendaftaran</h2></div>
            <p className="mt-3 text-xl font-bold text-ink-super-admin">{registrationFee ? formatPortalCurrency(registrationFee.amount) : 'Belum ditetapkan'}</p>
            {registrationFee?.type && <p className="mt-1 text-xs text-muted-super-admin">{registrationFee.type}</p>}
            {!registrationFee && <p className="mt-2 text-xs leading-5 text-muted-super-admin">Instansi belum mencantumkan biaya pendaftaran. Pengiriman formulir belum tersedia.</p>}
          </section>

          <section className="rounded-2xl border border-border-super-admin bg-surface-super-admin p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-ink-super-admin">Berkas wajib</h2>
              <span className="text-xs font-semibold text-muted-super-admin">{uploadedRequiredCount}/{requiredDocuments.length}</span>
            </div>
            <ul className="mt-3 space-y-2">
              {requiredDocuments.map((document) => {
                const uploaded = documents.some((item) => item.name === document.name && item.fileKey);
                return <li key={document.name} className="flex items-start gap-2 text-xs leading-5"><span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${uploaded ? 'bg-success-surface text-success-foreground' : 'bg-surface-muted-super-admin text-muted-super-admin'}`}>{uploaded ? <Check className="h-3 w-3" aria-hidden="true" /> : <span aria-hidden="true">·</span>}</span><span className={uploaded ? 'text-ink-super-admin' : 'text-muted-super-admin'}>{document.name}</span></li>;
              })}
            </ul>
            <p className="mt-4 border-t border-border-super-admin pt-3 text-xs leading-5 text-muted-super-admin">Berkas disimpan di browser ini selama mode lokal. Siapkan file asli sebelum mengirim.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}
