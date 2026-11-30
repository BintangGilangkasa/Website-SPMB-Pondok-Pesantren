import { landingPageData } from './landingPageData';

export const SANTRI_PORTAL = {
  tenantId: import.meta.env.VITE_TENANT_ID || 'al-falah',
  institution: landingPageData.institution,
  period: landingPageData.institution.period,
  faqs: landingPageData.faqs,
};

export const AVAILABLE_OFFERINGS = landingPageData.offerings.filter((offering) => offering.status === 'Buka');

export const ACTIVE_PAYMENT_METHODS = [
  { id: 'transfer-bank', label: 'Transfer bank' },
];

export const APPLICATION_FORM_VERSION = `${SANTRI_PORTAL.period}-v1`;

export const APPLICATION_DOCUMENTS = {
  NEW: ['Kartu Keluarga', 'Akta Kelahiran', 'Ijazah / SKL', 'Rapor terakhir'],
  TRANSFER: ['Kartu Keluarga', 'Akta Kelahiran', 'Surat pindah', 'Rapor terakhir'],
};

export const RE_REGISTRATION_DOCUMENTS = ['Surat pernyataan', 'Bukti kesehatan'];

export const PORTAL_FILE_RULES = {
  maxSize: 5 * 1024 * 1024,
  acceptedTypes: ['application/pdf', 'image/jpeg', 'image/png'],
};
