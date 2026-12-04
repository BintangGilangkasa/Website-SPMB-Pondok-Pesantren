import {
  ACTIVE_PAYMENT_METHODS,
  APPLICATION_DOCUMENTS,
  APPLICATION_FORM_VERSION,
  AVAILABLE_OFFERINGS,
  RE_REGISTRATION_DOCUMENTS,
  SANTRI_PORTAL,
} from '@/data/santriPortalData';
import { updateAdmissionWorkspace } from '@/services/admissionWorkspaceService';

const TERMINAL_APPLICATION_STATUSES = new Set(['Tidak Diterima', 'Dibatalkan']);
const UPLOAD_STATUSES = new Set(['Lengkap', 'Terverifikasi']);

export function createPortalId(prefix) {
  const random = globalThis.crypto?.randomUUID?.().replaceAll('-', '').slice(0, 10)
    || `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  return `${prefix}-${random.toUpperCase()}`;
}

export function getGuardianId(user) {
  const identity = String(user?.id || user?.contact || user?.email || '').trim().toLowerCase();
  if (!identity) return null;

  let hash = 2166136261;
  for (let index = 0; index < identity.length; index += 1) {
    hash = Math.imul(hash ^ identity.charCodeAt(index), 16777619);
  }

  return `wali-${(hash >>> 0).toString(36)}`;
}

function belongsToScope(record, scope) {
  return record?.tenantId === scope.tenantId && record?.guardianId === scope.guardianId;
}

function belongsToOwnedApplicationRecord(workspace, scope, record) {
  if (!scope.guardianId || !record?.applicationId) return false;
  const application = workspace.applications.find((item) => item.id === record.applicationId);
  return belongsToScope(application, scope)
    && (!record.tenantId || record.tenantId === scope.tenantId)
    && (!record.guardianId || record.guardianId === scope.guardianId);
}

function addNotification(workspace, scope, details) {
  const notification = {
    id: createPortalId('NOT'),
    tenantId: scope.tenantId,
    guardianId: scope.guardianId,
    title: details.title,
    message: details.message,
    childName: details.childName || '',
    applicationId: details.applicationId || '',
    createdAt: new Date().toISOString(),
    isRead: false,
    href: details.href || '/santri/beranda',
  };

  return [...workspace.notifications, notification];
}

function activeApplicationFor(workspace, scope, childId, currentId = '') {
  return workspace.applications.find((application) => (
    belongsToScope(application, scope)
    && application.childId === childId
    && application.period === (scope.period || SANTRI_PORTAL.period)
    && application.id !== currentId
    && !TERMINAL_APPLICATION_STATUSES.has(application.status)
  ));
}

function availableOfferings(scope) {
  return scope.offerings || AVAILABLE_OFFERINGS;
}

function requiredDocumentsFor(scope, type) {
  return scope.requiredApplicationDocuments?.[type]
    || scope.applicationDocuments?.[type]
    || APPLICATION_DOCUMENTS[type]
    || [];
}

function allDocumentsFor(scope, type) {
  return scope.applicationDocuments?.[type] || requiredDocumentsFor(scope, type);
}

function ownedChild(workspace, scope, childId) {
  return workspace.children.find((child) => child.id === childId && belongsToScope(child, scope));
}

export function getPortalResult(workspace, scope, applicationId) {
  const result = workspace.results?.[applicationId];
  if (!result || (result.tenantId && result.tenantId !== scope.tenantId)) return null;
  if (result.applicationId && result.applicationId !== applicationId) return null;
  if (result.guardianId && result.guardianId !== scope.guardianId) return null;
  return result;
}

export function savePortalChild(scope, values, childId = '') {
  if (!scope.guardianId) return { ok: false, error: 'Sesi wali tidak memiliki identitas akun.' };

  const name = values.name?.trim();
  if (!name) return { ok: false, error: 'Nama calon santri wajib diisi.' };

  let savedChild;
  updateAdmissionWorkspace(scope.tenantId, (workspace) => {
    const existing = childId && ownedChild(workspace, scope, childId);
    if (childId && !existing) return workspace;

    savedChild = {
      ...(existing || {}),
      ...values,
      id: existing?.id || createPortalId('CH'),
      tenantId: scope.tenantId,
      guardianId: scope.guardianId,
      name,
      updatedAt: new Date().toISOString(),
      createdAt: existing?.createdAt || new Date().toISOString(),
    };

    return {
      ...workspace,
      children: existing
        ? workspace.children.map((child) => child.id === existing.id ? savedChild : child)
        : [...workspace.children, savedChild],
    };
  });

  if (!savedChild) return { ok: false, error: 'Profil anak tidak ditemukan pada akun ini.' };
  return { ok: true, record: savedChild };
}

export function savePortalDraft(scope, values) {
  if (!scope.guardianId) return { ok: false, error: 'Sesi wali tidak memiliki identitas akun.' };

  let result = { ok: false, error: 'Profil anak tidak ditemukan pada akun ini.' };
  updateAdmissionWorkspace(scope.tenantId, (workspace) => {
    const child = ownedChild(workspace, scope, values.childId);
    if (!child) return workspace;

    const existing = values.id && workspace.applications.find((application) => (
      application.id === values.id && belongsToScope(application, scope)
    ));
    if (values.id && (!existing || !['Draft', 'Perlu Koreksi'].includes(existing.status))) {
      result = { ok: false, error: 'Pengajuan sudah dikirim dan tidak dapat diubah dari portal wali.' };
      return workspace;
    }

    const duplicate = activeApplicationFor(workspace, scope, child.id, existing?.id || '');
    if (duplicate) {
      result = {
        ok: false,
        error: `Anak ini sudah memiliki pengajuan aktif ${duplicate.id} untuk periode ${scope.period || SANTRI_PORTAL.period}.`,
      };
      return workspace;
    }

    const offering = availableOfferings(scope).find((item) => item.id === values.offeringId)
      || (existing?.offeringId === values.offeringId ? { id: existing.offeringId, title: existing.offering } : null);
    if (!offering) {
      result = { ok: false, error: 'Jalur ini sudah tidak tersedia. Pilih jalur yang masih dibuka.' };
      return workspace;
    }

    const type = values.type === 'TRANSFER' ? 'TRANSFER' : 'NEW';
    const requiredDocuments = allDocumentsFor(scope, type);
    const previousDocuments = values.documents || existing?.documents || [];
    const documents = requiredDocuments.map((name) => (
      previousDocuments.find((document) => document.name === name)
      || { name, status: 'Belum diunggah', fileKey: '', fileName: '' }
    ));
    const savedApplication = {
      ...(existing || {}),
      id: existing?.id || values.id || createPortalId('SPMB'),
      tenantId: scope.tenantId,
      guardianId: scope.guardianId,
      period: scope.period || SANTRI_PORTAL.period,
      formVersion: scope.formVersion || APPLICATION_FORM_VERSION,
      childId: child.id,
      childName: child.name,
      type,
      unit: values.unit ?? existing?.unit ?? '',
      grade: values.grade ?? existing?.grade ?? '',
      offeringId: offering.id,
      offering: offering.title,
      submittedAt: existing?.submittedAt || '',
      status: existing?.status === 'Perlu Koreksi' ? 'Perlu Koreksi' : 'Draft',
      result: existing?.result || '',
      form: { ...(existing?.form || {}), ...(values.form || {}) },
      documents,
      correctionNote: existing?.correctionNote || '',
      history: existing?.history || [],
      updatedAt: new Date().toISOString(),
    };

    result = { ok: true, record: savedApplication };
    return {
      ...workspace,
      applications: existing
        ? workspace.applications.map((application) => application.id === existing.id ? savedApplication : application)
        : [...workspace.applications, savedApplication],
    };
  });

  return result;
}

function validateApplication(workspace, scope, application) {
  const child = ownedChild(workspace, scope, application.childId);
  if (!child) return 'Profil anak tidak ditemukan pada akun ini.';
  if (application.formVersion !== (scope.formVersion || APPLICATION_FORM_VERSION)) return 'Formulir sudah diperbarui. Simpan ulang draft sebelum mengirim.';
  if (!availableOfferings(scope).some((offering) => offering.id === application.offeringId)) {
    return 'Jalur yang dipilih sudah tidak tersedia.';
  }

  const requiredFields = ['birthDate', 'gender', 'school', 'father', 'phone', 'address'];
  if (requiredFields.some((field) => !application.form?.[field]?.trim?.())) {
    return 'Lengkapi seluruh data yang wajib sebelum mengirim pengajuan.';
  }

  const missingDocument = requiredDocumentsFor(scope, application.type).find((name) => {
    const document = application.documents.find((item) => item.name === name);
    return !document?.fileKey || !UPLOAD_STATUSES.has(document.status);
  });
  if (missingDocument) return `Unggah dokumen ${missingDocument} sebelum mengirim.`;

  const duplicate = activeApplicationFor(workspace, scope, child.id, application.id);
  if (duplicate) return `Anak ini sudah memiliki pengajuan aktif ${duplicate.id} untuk periode ${scope.period || SANTRI_PORTAL.period}.`;

  const registrationFee = Object.hasOwn(scope, 'registrationFee')
    ? scope.registrationFee
    : workspace.tariffs.find((tariff) => tariff.type === 'Biaya pendaftaran' && tariff.status === 'Aktif');
  if (!registrationFee || !Number.isFinite(Number(registrationFee.amount)) || Number(registrationFee.amount) < 0) {
    return 'Tagihan pendaftaran belum tersedia. Hubungi sekretariat pesantren.';
  }

  return '';
}

export function submitPortalApplication(scope, applicationId) {
  if (!scope.guardianId) return { ok: false, error: 'Sesi wali tidak memiliki identitas akun.' };

  let result = { ok: false, error: 'Pengajuan tidak ditemukan pada akun ini.' };
  updateAdmissionWorkspace(scope.tenantId, (workspace) => {
    const application = workspace.applications.find((item) => item.id === applicationId && belongsToScope(item, scope));
    if (!application) return workspace;

    if (!['Draft', 'Perlu Koreksi'].includes(application.status)) {
      result = { ok: true, record: application, alreadySubmitted: true };
      return workspace;
    }

    const validationError = validateApplication(workspace, scope, application);
    if (validationError) {
      result = { ok: false, error: validationError };
      return workspace;
    }

    const now = new Date().toISOString();
    const savedApplication = {
      ...application,
      status: 'Menunggu Verifikasi',
      submittedAt: now,
      documents: application.documents.map((document) => ({
        ...document,
        status: document.status === 'Lengkap' ? 'Menunggu pemeriksaan' : document.status,
      })),
      history: [...application.history, { date: now, label: 'Pengajuan dikirim melalui portal wali' }],
    };
    const existingInvoice = workspace.invoices.find((invoice) => (
      invoice.applicationId === application.id && belongsToOwnedApplicationRecord(workspace, scope, invoice)
    ));
    const fee = Object.hasOwn(scope, 'registrationFee')
      ? scope.registrationFee
      : workspace.tariffs.find((tariff) => tariff.type === 'Biaya pendaftaran' && tariff.status === 'Aktif');
    const invoice = existingInvoice || {
      id: createPortalId('INV'),
      tenantId: scope.tenantId,
      guardianId: scope.guardianId,
      applicationId: application.id,
      childName: application.childName,
      type: 'Biaya pendaftaran',
      scope: 'Per pengajuan',
      amount: fee.amount,
      dueDate: fee.paymentDueDate || '',
      method: '',
      status: 'Menunggu Pembayaran',
      transactionId: '',
      attempts: [],
    };
    const notifications = addNotification(workspace, scope, {
      title: 'Pengajuan berhasil dikirim',
      message: `Pengajuan ${application.id} menunggu pemeriksaan administrasi.`,
      applicationId: application.id,
      childName: application.childName,
      href: `/wali-santri/pendaftaran?applicationId=${encodeURIComponent(application.id)}`,
    });

    result = { ok: true, record: savedApplication, invoice };
    return {
      ...workspace,
      applications: workspace.applications.map((item) => item.id === application.id ? savedApplication : item),
      invoices: existingInvoice ? workspace.invoices : [...workspace.invoices, invoice],
      notifications,
    };
  });

  return result;
}

export function choosePortalPaymentMethod(scope, invoiceId, methodId) {
  const method = ACTIVE_PAYMENT_METHODS.find((item) => item.id === methodId);
  if (!method) return { ok: false, error: 'Metode pembayaran tidak aktif.' };

  let updated = false;
  updateAdmissionWorkspace(scope.tenantId, (workspace) => ({
    ...workspace,
    invoices: workspace.invoices.map((invoice) => {
      if (invoice.id !== invoiceId || !belongsToOwnedApplicationRecord(workspace, scope, invoice) || invoice.status === 'Lunas') return invoice;
      updated = true;
      return { ...invoice, method: method.label };
    }),
  }));

  return updated ? { ok: true } : { ok: false, error: 'Tagihan tidak ditemukan atau sudah lunas.' };
}

export function submitPortalPaymentProof(scope, invoiceId, proof) {
  let result = { ok: false, error: 'Tagihan tidak ditemukan pada akun ini.' };
  updateAdmissionWorkspace(scope.tenantId, (workspace) => {
    const invoice = workspace.invoices.find((item) => (
      item.id === invoiceId && belongsToOwnedApplicationRecord(workspace, scope, item)
    ));
    if (!invoice) return workspace;
    if (invoice.status === 'Lunas') {
      result = { ok: false, error: 'Tagihan ini sudah dikonfirmasi lunas.' };
      return workspace;
    }
    if (!ACTIVE_PAYMENT_METHODS.some((method) => method.label === invoice.method)) {
      result = { ok: false, error: 'Pilih metode pembayaran yang aktif terlebih dahulu.' };
      return workspace;
    }
    if (invoice.status === 'Menunggu Verifikasi') {
      result = { ok: false, error: 'Bukti pembayaran sebelumnya masih menunggu pemeriksaan.' };
      return workspace;
    }

    const application = workspace.applications.find((item) => (
      item.id === invoice.applicationId && belongsToScope(item, scope)
    ));
    if (!application) return workspace;

    const attempt = {
      id: createPortalId('TRX'),
      method: invoice.method,
      proof,
      status: 'Menunggu Verifikasi',
      submittedAt: new Date().toISOString(),
    };
    const updatedInvoice = {
      ...invoice,
      status: 'Menunggu Verifikasi',
      transactionId: attempt.id,
      proof,
      attempts: [...(invoice.attempts || []), attempt],
    };
    result = { ok: true, record: updatedInvoice };
    return {
      ...workspace,
      invoices: workspace.invoices.map((item) => item.id === invoiceId ? updatedInvoice : item),
      notifications: addNotification(workspace, scope, {
        title: 'Bukti pembayaran diterima',
        message: `Bukti untuk tagihan ${invoice.id} menunggu konfirmasi pesantren.`,
        applicationId: application.id,
        childName: application.childName,
        href: `/wali-santri/tagihan-pembayaran?invoiceId=${encodeURIComponent(invoice.id)}`,
      }),
    };
  });

  return result;
}

export function submitPortalReRegistration(scope, applicationId, documents) {
  let result = { ok: false, error: 'Pengajuan tidak ditemukan pada akun ini.' };
  updateAdmissionWorkspace(scope.tenantId, (workspace) => {
    const application = workspace.applications.find((item) => item.id === applicationId && belongsToScope(item, scope));
    const publishedResult = getPortalResult(workspace, scope, applicationId);
    if (!application || !publishedResult?.published || publishedResult.decision !== 'Diterima') return workspace;

    const existing = workspace.reRegistrations.find((record) => (
      record.applicationId === applicationId && belongsToOwnedApplicationRecord(workspace, scope, record)
    ));
    if (existing?.status === 'Selesai' || existing?.status === 'Dalam Verifikasi') {
      result = { ok: true, record: existing, alreadySubmitted: true };
      return workspace;
    }

    const missing = RE_REGISTRATION_DOCUMENTS.find((name) => {
      const document = documents.find((item) => item.name === name);
      return !document?.fileKey || !UPLOAD_STATUSES.has(document.status);
    });
    if (missing) {
      result = { ok: false, error: `Unggah ${missing} sebelum mengirim daftar ulang.` };
      return workspace;
    }

    const record = {
      ...(existing || {}),
      tenantId: scope.tenantId,
      guardianId: scope.guardianId,
      applicationId,
      status: 'Dalam Verifikasi',
      paymentStatus: existing?.paymentStatus ?? null,
      documents: documents.map((document) => ({
        ...document,
        status: document.status === 'Lengkap' ? 'Menunggu pemeriksaan' : document.status,
      })),
      submittedAt: new Date().toISOString(),
      dueDate: existing?.dueDate || '',
    };
    result = { ok: true, record };
    return {
      ...workspace,
      reRegistrations: existing
        ? workspace.reRegistrations.map((item) => item.applicationId === applicationId && belongsToOwnedApplicationRecord(workspace, scope, item) ? record : item)
        : [...workspace.reRegistrations, record],
      notifications: addNotification(workspace, scope, {
        title: 'Berkas daftar ulang dikirim',
        message: `Persyaratan daftar ulang ${application.id} menunggu verifikasi.`,
        applicationId,
        childName: application.childName,
        href: '/santri/daftar-ulang',
      }),
    };
  });

  return result;
}

export function savePortalReRegistrationDraft(scope, applicationId, documents) {
  let result = { ok: false, error: 'Pengajuan tidak ditemukan pada akun ini.' };
  updateAdmissionWorkspace(scope.tenantId, (workspace) => {
    const application = workspace.applications.find((item) => item.id === applicationId && belongsToScope(item, scope));
    const publishedResult = getPortalResult(workspace, scope, applicationId);
    if (!application || !publishedResult?.published || publishedResult.decision !== 'Diterima') return workspace;

    const existing = workspace.reRegistrations.find((record) => (
      record.applicationId === applicationId && belongsToOwnedApplicationRecord(workspace, scope, record)
    ));
    if (existing?.status === 'Selesai') {
      result = { ok: false, error: 'Daftar ulang ini sudah selesai dan tidak dapat diubah.' };
      return workspace;
    }

    const record = {
      ...(existing || {}),
      tenantId: scope.tenantId,
      guardianId: scope.guardianId,
      applicationId,
      status: existing?.status || 'Belum Dimulai',
      paymentStatus: existing?.paymentStatus ?? null,
      documents,
      dueDate: existing?.dueDate || '',
    };
    result = { ok: true, record };
    return {
      ...workspace,
      reRegistrations: existing
        ? workspace.reRegistrations.map((item) => item.applicationId === applicationId && belongsToOwnedApplicationRecord(workspace, scope, item) ? record : item)
        : [...workspace.reRegistrations, record],
    };
  });
  return result;
}

export function markPortalNotificationRead(scope, notificationId = '') {
  updateAdmissionWorkspace(scope.tenantId, (workspace) => ({
    ...workspace,
    notifications: workspace.notifications.map((notification) => (
      belongsToScope(notification, scope) && (!notificationId || notification.id === notificationId)
        ? { ...notification, isRead: true }
        : notification
    )),
  }));
}

export function requestPortalContactChange(scope, currentContact, requestedContact) {
  const contact = requestedContact.trim();
  if (!contact) return { ok: false, error: 'Masukkan kontak baru terlebih dahulu.' };
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
  const isPhone = /^\+?[\d\s()-]{8,}$/.test(contact) && contact.replace(/\D/g, '').length >= 8;
  if (!isEmail && !isPhone) return { ok: false, error: 'Masukkan alamat email atau nomor WhatsApp yang valid.' };
  if (contact.toLowerCase() === String(currentContact || '').trim().toLowerCase()) {
    return { ok: false, error: 'Kontak baru sama dengan kontak saat ini.' };
  }

  let request;
  updateAdmissionWorkspace(scope.tenantId, (workspace) => {
    const existing = workspace.contactChangeRequests.find((item) => (
      belongsToScope(item, scope) && item.status === 'Menunggu verifikasi'
    ));
    request = existing
      ? { ...existing, requestedContact: contact, createdAt: new Date().toISOString() }
      : {
        id: createPortalId('CONTACT'),
        tenantId: scope.tenantId,
        guardianId: scope.guardianId,
        currentContact,
        requestedContact: contact,
        status: 'Menunggu verifikasi',
        createdAt: new Date().toISOString(),
      };
    return {
      ...workspace,
      contactChangeRequests: existing
        ? workspace.contactChangeRequests.map((item) => item.id === existing.id ? request : item)
        : [...workspace.contactChangeRequests, request],
      notifications: existing ? workspace.notifications : addNotification(workspace, scope, {
        title: 'Permintaan perubahan kontak dibuat',
        message: 'Kontak akun tetap sama sampai pesantren menyelesaikan verifikasi.',
        href: '/santri/akun',
      }),
    };
  });

  return { ok: true, record: request };
}
