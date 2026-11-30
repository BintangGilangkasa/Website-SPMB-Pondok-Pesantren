export default function PortalRecordContext({ childName, applicationId, institutionName, period }) {
  const details = [
    ['Calon santri', childName],
    ['Nomor pengajuan', applicationId],
    ['Pesantren', institutionName],
    ['Periode', period],
  ];

  return (
    <dl className="grid min-w-0 grid-cols-2 gap-x-4 gap-y-3 rounded-xl border border-landing-border bg-landing-paper/70 p-4 sm:grid-cols-4">
      {details.map(([label, value]) => (
        <div className="min-w-0" key={label}>
          <dt className="text-[11px] font-medium text-landing-muted">{label}</dt>
          <dd className="mt-1 break-words text-sm font-semibold text-landing-ink">{value || 'Belum tersedia'}</dd>
        </div>
      ))}
    </dl>
  );
}
