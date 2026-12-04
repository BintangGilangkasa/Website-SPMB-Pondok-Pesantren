import { useState } from 'react';
import { Alert, EmptyState, PageHeader, Stepper, Tabs } from '@/components/ui';
import { initialAdmissionWorkspace } from '@/data/admissionWorkspace';
import { landingPageData } from '@/data/landingPageData';
import { SANTRI_PORTAL } from '@/data/santriPortalData';
import {
  SelectionAnnouncementList,
  SelectionApplicantSelector,
  SelectionResultPanel,
  SelectionScheduleList,
  SelectionSummaryCards,
} from './components';

const SELECTION_TABS = [
  { id: 'hasil', label: 'Hasil seleksi' },
  { id: 'jadwal', label: 'Jadwal seleksi' },
  { id: 'pengumuman', label: 'Pengumuman' },
];

const applications = initialAdmissionWorkspace.applications.filter(
  (application) => application.status === 'Terverifikasi',
);

export default function SeleksiPengumumanPage() {
  const [selectedApplicationId, setSelectedApplicationId] = useState(applications[0]?.id || '');
  const [activeTab, setActiveTab] = useState(SELECTION_TABS[0].id);
  const application = applications.find((item) => item.id === selectedApplicationId);
  const result = application ? initialAdmissionWorkspace.results[application.id] : null;
  const published = Boolean(result?.published);
  const schedules = application
    ? initialAdmissionWorkspace.schedules.filter((schedule) => schedule.offering === application.offering)
    : [];
  const announcements = application && published
    ? initialAdmissionWorkspace.selectionHistory.filter((item) => (
      item.label.includes(application.id)
      && item.label.toLocaleLowerCase('id-ID').startsWith('hasil ')
    ))
    : [];
  const publishedResultsCount = applications.filter(
    (item) => initialAdmissionWorkspace.results[item.id]?.published,
  ).length;

  const timelineSteps = application ? [
    {
      label: 'Pengajuan dikirim',
      status: application.submittedAt ? 'complete' : 'pending',
    },
    {
      label: 'Administrasi terverifikasi',
      status: application.status === 'Terverifikasi' ? 'complete' : 'pending',
    },
    {
      label: 'Hasil diumumkan',
      status: published ? 'complete' : 'pending',
    },
  ] : [];

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-10">
      <PageHeader
        variant="portal"
        title="Seleksi & Pengumuman"
        description="Periksa jadwal seleksi, perkembangan pengajuan, dan hasil yang sudah diterbitkan pesantren."
      />

      <Alert variant="info" role="status">
        Data pada halaman ini merupakan contoh untuk pratinjau portal.
      </Alert>

      <SelectionSummaryCards
        applicationCount={applications.length}
        scheduleCount={schedules.length}
        offering={application?.offering}
        publishedResultCount={publishedResultsCount}
      />

      {application ? (
        <>
          <SelectionApplicantSelector
            applications={applications}
            selectedApplicationId={selectedApplicationId}
            onChange={setSelectedApplicationId}
            application={application}
            institutionName={landingPageData.institution.name}
            period={SANTRI_PORTAL.period}
          />

          <Tabs
            items={SELECTION_TABS}
            value={activeTab}
            onChange={setActiveTab}
            ariaLabel="Informasi seleksi"
            variant="buttons"
            idPrefix="selection-tab"
            panelIdPrefix="selection-panel"
          />

          {activeTab === 'hasil' && (
            <section aria-labelledby="selection-result-title" className="space-y-4">
              <Stepper
                steps={timelineSteps}
                ariaLabel="Tahapan seleksi"
                variant="numbered"
                columns={3}
              />
              <SelectionResultPanel application={application} result={result} />
            </section>
          )}

          {activeTab === 'jadwal' && (
            <SelectionScheduleList schedules={schedules} offering={application.offering} />
          )}

          {activeTab === 'pengumuman' && (
            <SelectionAnnouncementList announcements={announcements} />
          )}
        </>
      ) : (
        <EmptyState
          title="Belum ada pengajuan terverifikasi"
          description="Informasi seleksi akan tampil setelah administrasi pengajuan selesai diperiksa."
        />
      )}
    </div>
  );
}
