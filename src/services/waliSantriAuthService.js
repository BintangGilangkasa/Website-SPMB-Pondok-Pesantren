const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export function isWaliSantriAuthApiConfigured() {
  return Boolean(API_BASE_URL);
}

export async function authenticateWaliSantri(credentials) {
  if (!API_BASE_URL) {
    throw new Error('Layanan login belum terhubung ke server. Hubungi pengelola pesantren.');
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/auth/wali-santri/login`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ...credentials, email: credentials.email.trim() }),
    });
  } catch {
    throw new Error('Tidak dapat terhubung ke server login. Coba lagi beberapa saat.');
  }

  const responseText = await response.text();
  let payload = {};
  if (responseText) {
    try {
      payload = JSON.parse(responseText) ?? {};
    } catch {
      payload = { message: responseText };
    }
  }

  if (!response.ok) {
    throw new Error(payload.message || 'Email atau kata sandi tidak sesuai.');
  }

  const result = typeof payload === 'object' && payload !== null ? payload.data ?? payload : {};
  const user = result.user ?? result.account;
  const token = result.token ?? result.accessToken;

  if (user?.role !== 'wali_santri' || !token) {
    throw new Error('Respons login tidak berisi sesi wali santri yang valid.');
  }

  return { user, token };
}
