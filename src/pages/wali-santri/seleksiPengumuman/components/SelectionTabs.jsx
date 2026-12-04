export const SELECTION_TABS = [
  { id: 'hasil', label: 'Hasil seleksi' },
  { id: 'jadwal', label: 'Jadwal seleksi' },
  { id: 'pengumuman', label: 'Pengumuman' },
];

export default function SelectionTabs({ activeTab, onChange }) {
  return (
    <nav aria-label="Informasi seleksi" className="flex gap-2 overflow-x-auto border-b border-border-super-admin pb-2">
      {SELECTION_TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          aria-pressed={activeTab === tab.id}
          onClick={() => onChange(tab.id)}
          className={`min-h-11 shrink-0 rounded-lg px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri ${activeTab === tab.id ? 'bg-sidebar-deep-super-admin text-white' : 'text-muted-super-admin hover:bg-surface-muted-super-admin'}`}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
