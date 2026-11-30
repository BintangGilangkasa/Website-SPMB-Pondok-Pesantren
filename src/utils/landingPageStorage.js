const DEFAULT_TENANT_ID = import.meta.env.VITE_TENANT_ID || 'default';

export function getLandingPageTenantId(tenantId) {
  if (tenantId && typeof tenantId === 'object') {
    return tenantId.id || tenantId.tenantId || tenantId.slug || DEFAULT_TENANT_ID;
  }
  return tenantId || DEFAULT_TENANT_ID;
}

export function getLocalLandingPageTenantId() {
  try {
    const user = JSON.parse(window.localStorage.getItem('user') || '{}');
    return getLandingPageTenantId(user.tenant || user.tenantId);
  } catch {
    return getLandingPageTenantId();
  }
}

export function landingPageStorageKeys(tenantId) {
  const tenant = getLandingPageTenantId(tenantId);
  return {
    draft: `spmb-landing-page-draft:${tenant}`,
    published: `spmb-landing-page-published:${tenant}`,
    publicationStatus: `spmb-landing-page-publication-status:${tenant}`,
  };
}

export function readLocalPublicationStatus(tenantId) {
  try {
    const value = window.localStorage.getItem(landingPageStorageKeys(tenantId).publicationStatus);
    return value
      ? { isPublished: true, hasPublishedVersion: true, ...JSON.parse(value) }
      : { isPublished: true, hasPublishedVersion: true };
  } catch {
    return { isPublished: true, hasPublishedVersion: true };
  }
}

export function writeLocalPublicationStatus(status, tenantId) {
  window.localStorage.setItem(
    landingPageStorageKeys(tenantId).publicationStatus,
    JSON.stringify(status),
  );
}

export function readLocalPublishedPage(tenantId) {
  try {
    const value = window.localStorage.getItem(landingPageStorageKeys(tenantId).published);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}
