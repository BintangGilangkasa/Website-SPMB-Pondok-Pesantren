import { initialTenants } from '@/data/tenantData';
import { initialUsersData } from '@/data/usersData';
import { initialPlatformSettings } from '@/data/platformSettingsData';

const STORAGE_KEYS = {
  tenants: 'super_admin_tenants',
  users: 'super_admin_users',
  settings: 'super_admin_platform_settings',
};

const LEGACY_TENANT_IDS = {
  'Pesantren A': 'TEN-001',
  'Pesantren B': 'TEN-002',
  'Pesantren C': 'TEN-003',
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function readJson(key, fallback, isValid) {
  if (typeof window === 'undefined') return clone(fallback);

  try {
    const stored = window.localStorage.getItem(key);
    const parsed = stored ? JSON.parse(stored) : null;
    return isValid(parsed) ? parsed : clone(fallback);
  } catch {
    return clone(fallback);
  }
}

function writeJson(key, value) {
  if (typeof window === 'undefined') return false;

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function isTenantList(value) {
  return Array.isArray(value) && value.every((tenant) => (
    typeof tenant?.id === 'string'
    && typeof tenant?.name === 'string'
    && typeof tenant?.slug === 'string'
    && typeof tenant?.status === 'string'
  ));
}

function isUserList(value) {
  return Array.isArray(value) && value.every((user) => (
    typeof user?.id === 'string'
    && typeof user?.name === 'string'
    && typeof user?.email === 'string'
  ));
}

function getJakartaTimestamp() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day} ${values.hour}:${values.minute}`;
}

export function getSuperAdminTenants() {
  return readJson(STORAGE_KEYS.tenants, initialTenants, isTenantList);
}

export function saveSuperAdminTenants(tenants) {
  return writeJson(STORAGE_KEYS.tenants, tenants);
}

export function getSuperAdminUsers() {
  const tenants = getSuperAdminTenants();
  const users = readJson(STORAGE_KEYS.users, initialUsersData.users, isUserList);
  const neutralTenantLabel = String.fromCharCode(0x2014);

  return users.map((user) => {
    const tenantId = user.tenantId
      || LEGACY_TENANT_IDS[user.tenant]
      || tenants.find((item) => item.name === user.tenant)?.id
      || null;
    const tenant = tenants.find((item) => item.id === tenantId);
    const tenantLabel = user.role === 'Admin Utama Pesantren' ? user.tenant : neutralTenantLabel;
    return { ...user, tenantId, tenant: tenant?.name || tenantLabel || neutralTenantLabel };
  });
}

export function saveSuperAdminUsers(users) {
  return writeJson(STORAGE_KEYS.users, users);
}

export function getSuperAdminSettings() {
  const saved = readJson(STORAGE_KEYS.settings, initialPlatformSettings, (value) => (
    value && typeof value === 'object' && !Array.isArray(value)
  ));

  return {
    ...clone(initialPlatformSettings),
    ...saved,
    general: { ...clone(initialPlatformSettings.general), ...saved.general },
    security: { ...clone(initialPlatformSettings.security), ...saved.security },
    integrations: Array.isArray(saved.integrations) ? saved.integrations : clone(initialPlatformSettings.integrations),
    auditPolicies: { ...clone(initialPlatformSettings.auditPolicies), ...saved.auditPolicies },
  };
}

export function saveSuperAdminSettings(settings) {
  return writeJson(STORAGE_KEYS.settings, settings);
}

export function createTenantRecord(input, actor = 'Super Admin') {
  const tenants = getSuperAdminTenants();
  const nextNumber = tenants.reduce((highest, tenant) => {
    const match = tenant.id.match(/(\d+)$/);
    return Math.max(highest, match ? Number(match[1]) : 0);
  }, 0) + 1;
  const code = `TEN-${String(nextNumber).padStart(3, '0')}`;
  const tenant = {
    id: code,
    code,
    name: input.name.trim(),
    slug: input.slug.trim(),
    status: input.status,
    default_timezone: input.default_timezone,
    contact_email: input.contact_email.trim().toLowerCase(),
    admin_awal_name: input.admin_awal_name.trim(),
    admin_awal_email: input.admin_awal_email.trim().toLowerCase(),
    audit_history: [{
      date: getJakartaTimestamp(),
      action: input.status,
      by: actor,
      reason: 'Tenant dibuat dari console Super Admin',
    }],
  };

  return saveSuperAdminTenants([tenant, ...tenants]) ? tenant : null;
}

export function updateTenantStatus(tenantId, status, actor = 'Super Admin') {
  const tenants = getSuperAdminTenants();
  const tenant = tenants.find((item) => item.id === tenantId);
  if (!tenant || tenant.status === status) return tenant || null;

  const updatedTenant = {
    ...tenant,
    status,
    audit_history: [
      { date: getJakartaTimestamp(), action: status, by: actor, reason: 'Status diperbarui dari console Super Admin' },
      ...(tenant.audit_history || []),
    ],
  };
  const saved = saveSuperAdminTenants(tenants.map((item) => item.id === tenantId ? updatedTenant : item));
  return saved ? updatedTenant : null;
}
