import { Link, useParams } from 'react-router-dom';
import PortalEmptyState from '@/components/santri/PortalEmptyState';
import PortalPageHeading from '@/components/santri/PortalPageHeading';
import BerandaPage from './beranda/BerandaPage';
import PendaftaranPage from './PendaftaranPage';

const sectionContent = {
  pendaftaran: {
    title: 'Pendaftaran',
    description: 'Informasi pengajuan dan berkas pendaftaran santri.',
    emptyTitle: 'Belum ada pengajuan pendaftaran',
    emptyDescription: 'Data pendaftaran belum tersedia untuk akun ini. Anda dapat membaca jalur penerimaan dan persyaratan di laman informasi pesantren.',
    actionLabel: 'Lihat informasi penerimaan',
    to: '/landing-page',
  },
  'tagihan-pembayaran': {
    title: 'Tagihan & Pembayaran',
    description: 'Informasi tagihan dan riwayat pembayaran santri.',
    emptyTitle: 'Belum ada informasi pembayaran',
    emptyDescription: 'Data tagihan akan tampil di bagian ini setelah tersedia untuk akun wali.',
  },
  'seleksi-pengumuman': {
    title: 'Seleksi & Pengumuman',
    description: 'Perkembangan seleksi dan pengumuman resmi pesantren.',
    emptyTitle: 'Belum ada hasil seleksi',
    emptyDescription: 'Belum ada informasi seleksi untuk ditampilkan pada akun ini.',
  },
  'daftar-ulang': {
    title: 'Daftar Ulang',
    description: 'Informasi tahapan daftar ulang santri.',
    emptyTitle: 'Belum ada informasi daftar ulang',
    emptyDescription: 'Tahapan daftar ulang akan muncul di bagian ini setelah data santri tersedia.',
  },
  notifikasi: {
    title: 'Notifikasi',
    description: 'Pemberitahuan terkait proses pendaftaran dan administrasi santri.',
    emptyTitle: 'Belum ada notifikasi',
    emptyDescription: 'Pemberitahuan terbaru untuk akun ini akan ditampilkan di sini.',
  },
  'akun-bantuan': {
    title: 'Akun & Bantuan',
    description: 'Informasi akun wali dan bantuan penggunaan portal.',
    emptyTitle: 'Informasi akun belum tersedia',
    emptyDescription: 'Data profil akun wali belum terhubung ke halaman ini.',
  },
};

export default function PortalSectionPage() {
  const params = useParams();
  const section = params.section;
  const page = sectionContent[section];

  if (section === 'beranda') return <BerandaPage />;
  if (section === 'pendaftaran') return <PendaftaranPage />;

  if (!page) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-border-super-admin bg-surface-super-admin p-6 sm:p-8">
        <h1 className="text-xl font-bold text-ink-super-admin">Halaman tidak ditemukan</h1>
        <Link to="/wali-santri/beranda" className="mt-4 inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold text-primary-portal-santri focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-portal-santri">
          Kembali ke beranda
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <PortalPageHeading title={page.title} description={page.description} />
      <PortalEmptyState
        title={page.emptyTitle}
        description={page.emptyDescription}
        actionLabel={page.actionLabel}
        to={page.to}
      />
    </div>
  );
}
