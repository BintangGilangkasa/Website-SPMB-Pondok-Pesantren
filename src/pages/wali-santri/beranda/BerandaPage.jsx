import { Activity, AlertTriangle, ArrowRight, Bell, CalendarClock, CheckCircle2, ClipboardList, FileText, UserRound, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import PortalPageHeading from '@/components/santri/PortalPageHeading';
import { landingPageData } from '@/data/landingPageData';

const summaryCards = [
  { label: 'Profil anak terhubung', value: '2', note: 'Relasi akses aktif untuk wali', icon: UserRound },
  { label: 'Pengajuan dalam periode', value: '2', note: 'Nomor dan proses terpisah', icon: ClipboardList },
  { label: 'Butuh tindakan wali', value: '2', note: 'Koreksi berkas atau tagihan', icon: AlertTriangle },
  { label: 'Hasil terpublikasi', value: '0', note: 'Belum ada keputusan final', icon: CheckCircle2 },
];

const children = [
  {
    id: 'A',
    name: 'Anak A (Simulasi)',
    path: 'Penerimaan Baru - data simulasi',
    type: 'NEW',
    administration: 'VERIFIED',
    payment: 'UNPAID',
    selection: 'BELUM DIUMUMKAN',
    reRegistration: 'BELUM TERSEDIA',
    action: 'Periksa tagihan',
    actionPath: '/wali-santri/tagihan-pembayaran',
    actionIcon: Wallet,
  },
  {
    id: 'B',
    name: 'Anak B (Simulasi)',
    path: 'Penerimaan Pindahan - data simulasi',
    type: 'TRANSFER',
    administration: 'NEEDS_CORRECTION',
    payment: 'BELUM ADA TAGIHAN',
    selection: 'BELUM TERSEDIA',
    reRegistration: 'BELUM TERSEDIA',
    action: 'Perbaiki berkas',
    actionPath: '/wali-santri/pendaftaran',
    actionIcon: FileText,
  },
];

const recentActivity = [
  { title: 'Anak A - Administrasi terverifikasi', detail: 'VERIFIED dari Admin Pesantren · status data simulasi', tone: 'success' },
  { title: 'Anak B - Koreksi diminta', detail: 'NEEDS_CORRECTION pada berkas data simulasi', tone: 'warning' },
  { title: 'Pengumuman belum dipublikasikan', detail: 'Hasil seleksi belum tersedia pada pratinjau ini.', tone: 'muted' },
];

const reminders = [
  { title: 'Koreksi dokumen - Anak B', detail: 'Perbarui dokumen sebelum pengajuan dapat ditinjau.', icon: FileText },
  { title: 'Tagihan aktif - Anak A', detail: 'Tinjau informasi tagihan pada halaman pembayaran.', icon: Wallet },
  { title: 'Jadwal seleksi', detail: 'Informasi jadwal akan tampil setelah diterbitkan.', icon: CalendarClock },
];

const statusStyles = {
  VERIFIED: 'border-success-border bg-success-surface text-success-foreground',
  NEEDS_CORRECTION: 'border-warning-border bg-warning-surface text-warning-foreground',
  UNPAID: 'border-warning-border bg-warning-surface text-warning-foreground',
  'BELUM ADA TAGIHAN': 'border-border-super-admin bg-surface-muted-super-admin text-muted-super-admin',
  'BELUM DIUMUMKAN': 'border-info-border bg-info-surface text-info-foreground',
  'BELUM TERSEDIA': 'border-border-super-admin bg-surface-muted-super-admin text-muted-super-admin',
};

function StatusChip({ children: label }) {
  return (
    <span className={`inline-flex min-h-6 items-center rounded-full border px-2 text-[10px] font-semibold ${statusStyles[label] || 'border-border-super-admin bg-surface-muted-super-admin text-muted-super-admin'}`}>
      {label.replaceAll('_', ' ')}
    </span>
  );
}

function SummaryCard({ label, value, note, icon: Icon }) {
  return (
    <article className="rounded-xl border border-border-super-admin bg-surface-super-admin p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold leading-5 text-muted-super-admin">{label}</p>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-info-surface text-info-foreground">
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-2 text-2xl font-bold leading-none text-ink-super-admin">{value}</p>
      <p className="mt-2 text-[11px] leading-4 text-muted-super-admin">{note}</p>
    </article>
  );
}

function ChildCard({ child }) {
  const ActionIcon = child.actionIcon;

  return (
    <article className="rounded-2xl border border-border-super-admin bg-surface-super-admin p-4 sm:p-5">
      <div className="flex flex-col gap-3 border-b border-border-super-admin pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-accent-super-admin text-sm font-bold text-primary-portal-santri">{child.id}</span>
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-ink-super-admin">{child.name}</h3>
            <p className="mt-1 text-xs leading-5 text-muted-super-admin">{child.path}</p>
          </div>
        </div>
        <StatusChip>{child.administration}</StatusChip>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-border-super-admin py-3">
        <span className="rounded-full border border-border-super-admin px-2.5 py-1 text-[10px] font-semibold text-muted-super-admin">Periode {landingPageData.institution.period}</span>
        <span className="rounded-full border border-border-super-admin px-2.5 py-1 text-[10px] font-semibold text-muted-super-admin">{child.type}</span>
      </div>

      <dl className="grid gap-2 py-3 sm:grid-cols-2">
        <div className="rounded-lg bg-surface-muted-super-admin p-3">
          <dt className="text-[10px] text-muted-super-admin">Administrasi</dt>
          <dd className="mt-2"><StatusChip>{child.administration}</StatusChip></dd>
        </div>
        <div className="rounded-lg bg-surface-muted-super-admin p-3">
          <dt className="text-[10px] text-muted-super-admin">Pembayaran</dt>
          <dd className="mt-2"><StatusChip>{child.payment}</StatusChip></dd>
        </div>
        <div className="rounded-lg bg-surface-muted-super-admin p-3">
          <dt className="text-[10px] text-muted-super-admin">Seleksi & hasil</dt>
          <dd className="mt-2"><StatusChip>{child.selection}</StatusChip></dd>
        </div>
        <div className="rounded-lg bg-surface-muted-super-admin p-3">
          <dt className="text-[10px] text-muted-super-admin">Daftar ulang</dt>
          <dd className="mt-2"><StatusChip>{child.reRegistration}</StatusChip></dd>
        </div>
      </dl>

      <div className="flex flex-col gap-2 pt-1 sm:flex-row">
        <Link to="/wali-santri/seleksi-pengumuman" className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-border-super-admin px-3 text-xs font-semibold text-ink-super-admin hover:bg-surface-muted-super-admin focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-portal-santri">
          <Activity className="h-4 w-4" aria-hidden="true" /> Lihat status lengkap
        </Link>
        <Link to={child.actionPath} className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-primary-portal-santri px-3 text-xs font-semibold text-white hover:bg-landing-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-portal-santri focus-visible:ring-offset-2">
          <ActionIcon className="h-4 w-4" aria-hidden="true" /> {child.action}
        </Link>
      </div>
    </article>
  );
} 

export default function BerandaPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-5">

      <PortalPageHeading
        eyebrow="PORTAL WALI · CP-01"
        title="Beranda pendaftaran"
        description="Pantau status anak dan pengajuan melalui satu halaman. Status administrasi, pembayaran, seleksi, dan daftar ulang tampil berdasarkan data yang tersedia."
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {summaryCards.map((card) => <SummaryCard key={card.label} {...card} />)}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,1fr)]">
        <section aria-labelledby="attention-title" className="rounded-2xl border border-warning-border bg-warning-surface p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-warning-border bg-white text-warning-foreground">
              <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wide text-warning-foreground">Langkah berikutnya</p>
              <h2 id="attention-title" className="mt-2 text-base font-bold text-ink-super-admin">Perbaikan dokumen perlu ditindaklanjuti</h2>
              <p className="mt-2 text-sm leading-6 text-muted-super-admin">Anak B (Simulasi) - Nomor Pengajuan B. Periksa catatan koreksi administrasi pada pendaftaran.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link to="/wali-santri/pendaftaran" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary-portal-santri px-3 text-xs font-semibold text-white hover:bg-landing-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-portal-santri focus-visible:ring-offset-2">
                  <FileText className="h-4 w-4" aria-hidden="true" /> Perbaiki berkas
                </Link>
                <a href="#status-anak" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-super-admin bg-white px-3 text-xs font-semibold text-ink-super-admin hover:bg-surface-accent-super-admin focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-portal-santri">
                  Lihat status anak
                </a>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="context-title" className="rounded-2xl border border-border-super-admin bg-surface-super-admin p-5 sm:p-6">
          <h2 id="context-title" className="text-sm font-bold text-ink-super-admin">Informasi konteks</h2>
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 text-xs">
            <div><dt className="text-muted-super-admin">Tenant</dt><dd className="mt-1 font-semibold text-ink-super-admin">{landingPageData.institution.name}</dd></div>
            <div><dt className="text-muted-super-admin">Periode</dt><dd className="mt-1 font-semibold text-ink-super-admin">{landingPageData.institution.period}</dd></div>
            <div><dt className="text-muted-super-admin">Anak</dt><dd className="mt-1 font-semibold text-ink-super-admin">2 profil simulasi</dd></div>
            <div><dt className="text-muted-super-admin">Status</dt><dd className="mt-1 font-semibold text-ink-super-admin">Data simulasi</dd></div>
          </dl>
          <p className="mt-4 border-t border-border-super-admin pt-3 text-xs leading-5 text-muted-super-admin">Informasi penerimaan dan pengumuman mengikuti data resmi yang diterbitkan pesantren.</p>
        </section>
      </div>

      <section id="status-anak" aria-labelledby="children-title" className="space-y-3 scroll-mt-20">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="children-title" className="text-lg font-bold text-ink-super-admin">Status setiap anak</h2>
            <p className="mt-1 text-sm text-muted-super-admin">Data simulasi untuk menampilkan susunan informasi pada beranda.</p>
          </div>
          <span className="self-start rounded-full border border-info-border bg-info-surface px-3 py-1.5 text-[11px] font-semibold text-info-foreground">2 pengajuan - periode simulasi</span>
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          {children.map((child) => <ChildCard key={child.id} child={child} />)}
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(18rem,1fr)]">
        <section aria-labelledby="activity-title" className="rounded-2xl border border-border-super-admin bg-surface-super-admin p-5">
          <div className="flex items-center justify-between gap-3 border-b border-border-super-admin pb-3">
            <h2 id="activity-title" className="text-sm font-bold text-ink-super-admin">Aktivitas pengajuan</h2>
            <Link to="/wali-santri/pendaftaran" className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-primary-portal-santri hover:bg-surface-accent-super-admin focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-portal-santri">
              Pendaftaran saya <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="divide-y divide-border-super-admin">
            {recentActivity.map((activity) => (
              <li key={activity.title} className="flex gap-3 py-3">
                <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${activity.tone === 'success' ? 'bg-success-foreground' : activity.tone === 'warning' ? 'bg-warning-foreground' : 'bg-disabled-super-admin'}`} aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-ink-super-admin">{activity.title}</p>
                  <p className="mt-1 text-xs leading-5 text-muted-super-admin">{activity.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="reminders-title" className="rounded-2xl border border-border-super-admin bg-surface-super-admin p-5">
          <div className="flex items-center justify-between gap-3 border-b border-border-super-admin pb-3">
            <h2 id="reminders-title" className="text-sm font-bold text-ink-super-admin">Tenggat & pengingat</h2>
            <Link to="/wali-santri/notifikasi" aria-label="Lihat notifikasi" className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-primary-portal-santri hover:bg-surface-accent-super-admin focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-portal-santri">
              <Bell className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <ul className="divide-y divide-border-super-admin">
            {reminders.map(({ title, detail, icon: Icon }) => (
              <li key={title} className="flex gap-3 py-3">
                <Icon className="mt-0.5 h-4 w-4 shrink-0 text-warning-foreground" aria-hidden="true" />
                <div><p className="text-xs font-semibold text-ink-super-admin">{title}</p><p className="mt-1 text-xs leading-5 text-muted-super-admin">{detail}</p></div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
