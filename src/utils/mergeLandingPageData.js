import { landingPageData } from '@/data/landingPageData';

export function mergeLandingPageData(response) {
  const remote = response?.content ?? response?.landingPage ?? response ?? {};
  const fallback = landingPageData;
  const remoteRequirements = remote.requirements ?? {};

  return {
    ...fallback,
    ...remote,
    features: { ...fallback.features, ...(remote.features ?? {}) },
    tenantId: response?.tenantId ?? remote.tenantId ?? remote.institution?.tenantId ?? null,
    institution: { ...fallback.institution, ...(remote.institution ?? {}) },
    hero: { ...fallback.hero, ...(remote.hero ?? {}) },
    about: { ...fallback.about, ...(remote.about ?? {}) },
    requirements: {
      ...fallback.requirements,
      ...remoteRequirements,
      documents: remoteRequirements.documents ?? fallback.requirements.documents,
      fees: remoteRequirements.fees ?? fallback.requirements.fees,
    },
    educationList: remote.educationList ?? fallback.educationList,
    offerings: remote.offerings ?? fallback.offerings,
    timelines: remote.timelines ?? fallback.timelines,
    steps: remote.steps ?? fallback.steps,
    environments: remote.environments ?? fallback.environments,
    faqs: remote.faqs ?? fallback.faqs,
  };
}
