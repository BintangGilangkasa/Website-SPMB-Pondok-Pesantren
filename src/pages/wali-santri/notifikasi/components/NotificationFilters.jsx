import { SearchInput, Select, ToggleGroup } from '@/components/ui';

const statusOptions = [
  { id: 'all', label: 'Semua' },
  { id: 'unread', label: 'Belum dibaca' },
  { id: 'read', label: 'Sudah dibaca' },
];

export default function NotificationFilters({
  activeStatus,
  onStatusChange,
  childOptions = [],
  selectedChild,
  onChildChange,
  query,
  onQueryChange,
}) {
  return (
    <section aria-label="Filter pemberitahuan" className="flex flex-col gap-3 rounded-xl border border-landing-border bg-white p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
      <div className="flex flex-wrap items-center gap-2">
        <ToggleGroup
          label="Filter status pesan"
          items={statusOptions}
          value={activeStatus}
          onChange={onStatusChange}
          variant="pills"
        />

        <Select
          label="Filter anak"
          labelClassName="sr-only"
          variant="unstyled"
          value={selectedChild}
          onChange={(event) => onChildChange(event.target.value)}
          wrapperClassName="space-y-0"
          className="min-h-11 max-w-44 rounded-lg border border-landing-border bg-white px-3 text-xs font-semibold text-landing-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-brand sm:max-w-48"
        >
          <option value="all">Semua anak</option>
          {childOptions.map((child) => <option key={child} value={child}>{child}</option>)}
        </Select>
      </div>

      <SearchInput
        label="Cari pesan"
        srOnlyLabel
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder="Cari pesan"
        variant="portal"
        wrapperClassName="w-full space-y-0 sm:max-w-64"
        className="border-landing-border text-sm"
      />
    </section>
  );
}
