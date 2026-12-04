import { Link, useParams } from 'react-router-dom';
import { Button, EmptyState, PageHeader } from '@/components/ui';
import BerandaPage from './beranda/BerandaPage';
import PendaftaranPage from './PendaftaranPage';
import TagihanPembayaran from './tagihanPembayaran/TagihanPembayaran';
import SeleksiPengumumanPage from './seleksiPengumuman/SeleksiPengumumanPage';
import DaftarUlangPage from './daftarUlang/DaftarUlangPage';
import NotifikasiPage from './notifikasi/NotifikasiPage';
import AkunBantuanPage from './akunBantuan/AkunBantuanPage';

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
};

export default function PortalSectionPage() {
  const params = useParams();
  const section = params.section;
  const page = sectionContent[section];

  if (section === 'beranda') return <BerandaPage />;
  if (section === 'pendaftaran') return <PendaftaranPage />;
  if (section === 'tagihan-pembayaran') return <TagihanPembayaran />;
  if (section === 'seleksi-pengumuman') return <SeleksiPengumumanPage />;
  if (section === 'daftar-ulang') return <DaftarUlangPage />;
  if (section === 'notifikasi') return <NotifikasiPage />;
  if (section === 'akun-bantuan') return <AkunBantuanPage />;

  if (!page) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-border-super-admin bg-surface-super-admin p-6 sm:p-8">
        <h1 className="text-xl font-bold text-ink-super-admin">Halaman tidak ditemukan</h1>
        <Button as={Link} to="/wali-santri/beranda" variant="ghost" size="lg" className="mt-4 px-3 text-primary-portal-santri">
          Kembali ke beranda
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5">
      <PageHeader variant="portal" title={page.title} description={page.description} />
      <EmptyState
        title={page.emptyTitle}
        description={page.emptyDescription}
        actionLabel={page.actionLabel}
        to={page.to}
        className="rounded-2xl sm:p-7"
      />
    </div>
  );
}
