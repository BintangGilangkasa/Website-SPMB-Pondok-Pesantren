import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { PublicFooter, PublicNavbar } from '@/layouts';
import {
  AboutSection,
  AdmissionSection,
  ContactSection,
  FacilitiesSection,
  FaqSection,
  HeroSection,
  ProgramsSection,
  RegistrationTimelineSection,
  RequirementsSection,
} from '@/components/landing-page';
import { usePublishedLandingPage } from '@/hooks/usePublishedLandingPage';

export default function LandingPage() {
  const location = useLocation();
  const previewDraft = location.state?.previewDraft;
  const isPreview = Boolean(previewDraft);
  const { pageData, isLoading, loadFailed, isPublished } = usePublishedLandingPage({ previewDraft });

  if (isLoading) {
    return <main className="flex min-h-screen items-center justify-center bg-landing-paper px-4 font-sans text-landing-ink" role="status">Memuat informasi pesantren...</main>;
  }

  if (loadFailed) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-landing-paper px-4 font-sans text-landing-ink">
        <section className="max-w-lg rounded-2xl border border-warning-border bg-landing-surface p-6 text-center" role="alert">
          <h1 className="text-xl font-bold">Informasi belum dapat dimuat</h1>
          <p className="mt-2 text-sm leading-6 text-landing-muted">Coba buka laman ini kembali beberapa saat lagi.</p>
        </section>
      </main>
    );
  }

  if (!isPublished) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-landing-paper px-4 font-sans text-landing-ink">
        <section className="max-w-lg rounded-2xl border border-landing-border bg-landing-surface p-6 text-center sm:p-8">
          <h1 className="text-xl font-bold">Website penerimaan sedang tidak aktif</h1>
          <p className="mt-2 text-sm leading-6 text-landing-muted">Silakan hubungi pihak pesantren untuk mendapatkan informasi lebih lanjut.</p>
        </section>
      </main>
    );
  }

  const {
    features,
    institution,
    hero,
    about,
    educationList,
    offerings,
    timelines,
    requirements,
    steps,
    environments,
    faqs,
  } = pageData;

  return (
    <div className="min-h-screen bg-landing-paper font-sans text-landing-ink">
      <PublicNavbar institutionName={institution.name} contactEmail={institution.contactEmail} tenantId={pageData.tenantId} features={features} />
      {isPreview && (
        <div className="flex flex-col items-center justify-between gap-2 bg-sidebar-deep-super-admin px-4 py-3 text-sm text-white sm:flex-row sm:px-6" role="status">
          <p>Pratinjau draft backoffice. Konten ini belum diterbitkan.</p>
          <Link to="/admin-institusi/landing-page" className="inline-flex min-h-11 items-center rounded-lg px-3 font-semibold text-white underline underline-offset-4  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Kembali ke editor</Link>
        </div>
      )}
      {isLoading && (
        <p className="bg-landing-surface px-4 py-2 text-center text-sm text-landing-muted" role="status" aria-live="polite">
          Memuat informasi landing page terbaru...
        </p>
      )}
      {loadFailed && (
        <div className="border-b border-warning-border bg-warning-surface px-4 py-3 text-center text-sm text-warning-foreground" role="alert">
          Informasi terbaru belum dapat dimuat. Halaman menampilkan konten cadangan.
        </div>
      )}
      <main>
        <HeroSection data={hero} features={features} institutionName={institution.name} contactEmail={institution.contactEmail} tenantId={pageData.tenantId} />
        {features.about && <AboutSection data={about} />}
        {features.educationList && <ProgramsSection programs={educationList} />}
        {features.offerings && <AdmissionSection offerings={offerings} />}
        {features.registration && <RegistrationTimelineSection timelines={timelines} steps={steps} />}
        {features.requirements && <RequirementsSection requirements={requirements} />}
        {features.environments && <FacilitiesSection environments={environments} />}
        {features.faqs && <FaqSection faqs={faqs} />}
        {features.contact && <ContactSection institution={institution} />}
      </main>
      <PublicFooter data={pageData} features={features} />
    </div>
  );
}
