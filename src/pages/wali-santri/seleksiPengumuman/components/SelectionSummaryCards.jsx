import { CalendarDays, Check, FileText } from 'lucide-react';
import { StatCard } from '@/components/ui';

export default function SelectionSummaryCards({ applicationCount, scheduleCount, offering, publishedResultCount }) {
  const cards = [
    {
      label: 'Pengajuan terverifikasi',
      value: applicationCount,
      description: 'Pilih calon santri untuk melihat prosesnya.',
      icon: FileText,
    },
    {
      label: 'Jadwal pada jalur ini',
      value: scheduleCount,
      description: offering || 'Jadwal mengikuti jalur penerimaan.',
      icon: CalendarDays,
    },
    {
      label: 'Hasil sudah diumumkan',
      value: publishedResultCount,
      description: 'Hasil draft belum ditampilkan kepada wali.',
      icon: Check,
    },
  ];

  return (
    <section aria-label="Ringkasan seleksi" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {cards.map((card) => (
        <StatCard key={card.label} {...card} />
      ))}
    </section>
  );
}
