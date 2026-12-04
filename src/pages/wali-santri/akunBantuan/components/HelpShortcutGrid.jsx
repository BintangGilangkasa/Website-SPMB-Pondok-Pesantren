import { ArrowUpRight, Bell, ClipboardList, Megaphone, WalletCards } from 'lucide-react';
import { Link } from 'react-router-dom';

const shortcuts = [
  { title: 'Pendaftaran & berkas', description: 'Periksa data dan kelengkapan dokumen.', to: '/wali-santri/pendaftaran', icon: ClipboardList },
  { title: 'Seleksi & pengumuman', description: 'Lihat jadwal dan hasil seleksi.', to: '/wali-santri/seleksi-pengumuman', icon: Megaphone },
  { title: 'Tagihan & pembayaran', description: 'Periksa tagihan dan status pembayaran.', to: '/wali-santri/tagihan-pembayaran', icon: WalletCards },
  { title: 'Notifikasi', description: 'Baca pemberitahuan terbaru.', to: '/wali-santri/notifikasi', icon: Bell },
];

export default function HelpShortcutGrid() {
  return (
    <section aria-labelledby="help-shortcuts-title" className="space-y-3">
      <div>
        <h2 id="help-shortcuts-title" className="text-lg font-bold text-landing-ink">Bantuan berdasarkan kebutuhan</h2>
        <p className="mt-1 text-sm text-landing-muted">Buka bagian portal yang berkaitan dengan pertanyaan Anda.</p>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {shortcuts.map(({ title, description, to, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              className="group flex min-h-28 items-start gap-3 rounded-xl border border-landing-border bg-white p-4 transition-colors hover:border-landing-brand hover:bg-landing-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-brand"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-landing-paper text-landing-brand">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2 text-sm font-bold text-landing-ink">
                  {title}<ArrowUpRight className="h-4 w-4 shrink-0 text-landing-muted transition-colors group-hover:text-landing-brand" aria-hidden="true" />
                </span>
                <span className="mt-1 block text-xs leading-5 text-landing-muted">{description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
