import { useEffect, useState } from 'react';
import { landingPageData } from '@/data/landingPageData';
import { getPublishedLandingPage, isLandingPageApiConfigured } from '@/services/landingPageService';
import { mergeLandingPageData } from '@/utils/mergeLandingPageData';
import {
  getLocalLandingPageTenantId,
  readLocalPublishedPage,
  readLocalPublicationStatus,
} from '@/utils/landingPageStorage';

function responseIsPublished(response) {
  if (typeof response?.isPublished === 'boolean') return response.isPublished;
  return !['draft', 'unpublished', 'inactive', 'disabled'].includes(String(response?.status || '').toLowerCase());
}

export function usePublishedLandingPage({ previewDraft } = {}) {
  const isPreview = Boolean(previewDraft);
  const apiConfigured = isLandingPageApiConfigured();
  const [publishedPageData, setPublishedPageData] = useState(() => {
    if (apiConfigured) return landingPageData;
    return mergeLandingPageData(readLocalPublishedPage(getLocalLandingPageTenantId()));
  });
  const [isSitePublished, setIsSitePublished] = useState(() => (
    isPreview || !apiConfigured ? readLocalPublicationStatus(getLocalLandingPageTenantId()).isPublished : false
  ));
  const [hasLoaded, setHasLoaded] = useState(!apiConfigured);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    if (isPreview || !apiConfigured) return undefined;

    let isCurrent = true;
    getPublishedLandingPage()
      .then((response) => {
        if (isCurrent) {
          setPublishedPageData(mergeLandingPageData(response));
          setIsSitePublished(responseIsPublished(response));
          setLoadFailed(false);
        }
      })
      .catch(() => {
        if (isCurrent) {
          setLoadFailed(true);
          setIsSitePublished(false);
        }
      })
      .finally(() => {
        if (isCurrent) setHasLoaded(true);
      });

    return () => {
      isCurrent = false;
    };
  }, [apiConfigured, isPreview]);

  return {
    pageData: isPreview ? mergeLandingPageData(previewDraft) : publishedPageData,
    isLoading: !isPreview && apiConfigured && !hasLoaded,
    loadFailed: !isPreview && loadFailed,
    isPublished: isPreview || isSitePublished,
  };
}

export default usePublishedLandingPage;
