import { Check } from 'lucide-react';

export default function SelectionTimeline({ application, result }) {
  const steps = [
    { label: 'Pengajuan dikirim', complete: Boolean(application.submittedAt) },
    { label: 'Administrasi terverifikasi', complete: application.status === 'Terverifikasi' },
    { label: 'Hasil diumumkan', complete: Boolean(result?.published) },
  ];

  return (
    <ol aria-label="Tahapan seleksi" className="grid gap-3 sm:grid-cols-3">
      {steps.map((step, index) => (
        <li key={step.label} className="flex items-start gap-3 rounded-xl border border-border-super-admin bg-white p-3">
          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${step.complete ? 'border-success-border bg-success-surface text-success-foreground' : 'border-border-super-admin bg-surface-muted-super-admin text-muted-super-admin'}`}>
            {step.complete ? <Check className="h-4 w-4" aria-hidden="true" /> : index + 1}
          </span>
          <span className="pt-1 text-xs font-semibold leading-5 text-ink-super-admin">{step.label}</span>
        </li>
      ))}
    </ol>
  );
}
