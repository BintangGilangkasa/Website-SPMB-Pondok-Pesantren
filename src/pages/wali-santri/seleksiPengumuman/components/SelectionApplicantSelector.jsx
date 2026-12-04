import { DetailGrid, Select } from '@/components/ui';

export default function SelectionApplicantSelector({
  applications,
  selectedApplicationId,
  onChange,
  application,
  institutionName,
  period,
}) {
  return (
    <section className="space-y-3 rounded-xl border border-border-super-admin bg-surface-super-admin p-4 sm:p-5">
      <Select
        id="selection-application"
        label="Calon santri"
        variant="portal"
        value={selectedApplicationId}
        onChange={(event) => onChange(event.target.value)}
        labelClassName="text-xs text-muted-super-admin"
        className="font-semibold text-ink-super-admin sm:max-w-xl"
      >
        {applications.map((item) => (
          <option key={item.id} value={item.id}>{item.childName} · {item.id}</option>
        ))}
      </Select>
      <DetailGrid
        variant="paper"
        columns={4}
        items={[
          { label: 'Calon santri', value: application.childName },
          { label: 'Nomor pengajuan', value: application.id },
          { label: 'Pesantren', value: institutionName },
          { label: 'Periode', value: period },
        ]}
      />
    </section>
  );
}
