import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background-super-admin px-4 py-16 font-sans text-ink-super-admin">
      <section className="w-full max-w-lg rounded-2xl border border-border-super-admin bg-surface-super-admin p-6 text-center sm:p-10">
        <p className="text-sm font-bold tracking-wide text-primary-super-admin">404</p>
        <h1 className="mt-3 text-2xl font-bold sm:text-3xl">Halaman tidak ditemukan</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted-super-admin">
          Alamat yang Anda buka tidak tersedia atau sudah berubah.
        </p>
        <Link
          to="/landing-page"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-lg bg-primary-super-admin px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover-super-admin focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-super-admin focus-visible:ring-offset-2"
        >
          Kembali ke laman utama
        </Link>
      </section>
    </main>
  );
}
