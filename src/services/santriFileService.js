import { PORTAL_FILE_RULES } from '@/data/santriPortalData';

const DATABASE_NAME = 'spmb-santri-portal-files';
const STORE_NAME = 'files';
const DATABASE_VERSION = 1;

function openDatabase() {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('Penyimpanan berkas tidak tersedia di browser ini.'));
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Penyimpanan berkas gagal dibuka.'));
  });
}

export function validatePortalFile(file) {
  if (!file) return 'Pilih berkas terlebih dahulu.';
  if (!PORTAL_FILE_RULES.acceptedTypes.includes(file.type)) {
    return 'Gunakan berkas PDF, JPG, atau PNG.';
  }
  if (file.size <= 0 || file.size > PORTAL_FILE_RULES.maxSize) {
    return 'Ukuran berkas harus lebih dari 0 dan maksimal 5 MB.';
  }
  return '';
}

export async function savePortalFile(key, file) {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).put({ key, file, fileName: file.name, type: file.type, size: file.size });
    transaction.oncomplete = () => {
      database.close();
      resolve(true);
    };
    transaction.onerror = () => {
      database.close();
      reject(transaction.error || new Error('Berkas tidak dapat disimpan.'));
    };
  });
}

export async function downloadPortalFile(key, fileName) {
  const database = await openDatabase();

  const record = await new Promise((resolve, reject) => {
    const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Berkas tidak dapat dibuka.'));
  });

  database.close();

  if (!record?.file) throw new Error('Berkas tidak ditemukan di browser ini.');

  const objectUrl = URL.createObjectURL(record.file);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = fileName || record.fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
}
