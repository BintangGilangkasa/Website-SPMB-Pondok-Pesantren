import { useState } from 'react';
import { mergeLandingPageData } from '@/utils/mergeLandingPageData';
import {
  getLocalLandingPageTenantId,
  readLocalPublishedPage,
  readLocalPublicationStatus,
} from '@/utils/landingPageStorage';

export function usePublishedLandingPage({ previewDraft } = {}) {
  const isPreview = Boolean(previewDraft);
  const [publishedPageData] = useState(() => (
    mergeLandingPageData(readLocalPublishedPage(getLocalLandingPageTenantId()))
  ));
  const [isSitePublished] = useState(() => (
    isPreview || readLocalPublicationStatus(getLocalLandingPageTenantId()).isPublished
  ));

  return {
    pageData: isPreview ? mergeLandingPageData(previewDraft) : publishedPageData,
    isLoading: false,
    loadFailed: false,
    isPublished: isPreview || isSitePublished,
  };
}

export default usePublishedLandingPage;
