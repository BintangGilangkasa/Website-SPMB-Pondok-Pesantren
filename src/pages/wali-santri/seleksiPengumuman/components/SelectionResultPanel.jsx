import { Printer } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Alert, Badge, Button, DetailGrid } from '@/components/ui';

export default function SelectionResultPanel({ application, result }) {
  const published = Boolean(result?.published);

  return (
    <article className="rounded-2xl border border-border-super-admin bg-surface-super-admin p-5 sm:p-6">
      <div className="flex flex-col gap-3 border-b border-border-super-admin pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-muted-super-admin">HASIL SELEKSI</p>
          <h2 id="selection-result-title" className="mt-1 text-lg font-bold text-ink-super-admin">{application.childName}</h2>
          <p className="mt-1 text-sm text-muted-super-admin">{application.offering} · {application.id}</p>
        </div>
        <Badge variant={published ? result.decision : 'Menunggu Keputusan'}>
          {published ? result.decision : 'Menunggu Keputusan'}
        </Badge>
      </div>

      {published ? (
        <div className="mt-4 space-y-4">
          <Alert
            variant={result.decision === 'Diterima' ? 'success' : 'info'}
            title={result.decision === 'Diterima' ? 'Hasil seleksi telah diterbitkan.' : 'Keputusan seleksi telah diterbitkan.'}
            className="text-ink-super-admin"
          >
            <p className="text-muted-super-admin">
              {result.decision === 'Diterima'
                ? 'Silakan lanjutkan persyaratan daftar ulang pada halaman Daftar Ulang.'
                : 'Pengumuman ini merujuk pada nomor pengajuan yang tercantum di atas.'}
            </p>
          </Alert>

          <DetailGrid
            variant="bordered"
            columns={2}
            items={[
              { label: 'Keputusan', value: result.decision },
              ...(result.score !== null && result.score !== undefined
                ? [{ label: 'Nilai seleksi', value: result.score }]
                : []),
            ]}
          />

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button variant="secondary" size="lg" onClick={() => window.print()}>
              <Printer className="h-4 w-4" aria-hidden="true" /> Cetak hasil
            </Button>
            {result.decision === 'Diterima' && (
              <Button as={Link} to="/wali-santri/daftar-ulang" variant="primary" size="lg">
                Buka daftar ulang
              </Button>
            )}
          </div>
        </div>
      ) : (
        <Alert
          variant="info"
          role="status"
          title="Hasil belum diumumkan"
          className="mt-4"
        >
          <p className="text-muted-super-admin">
            Pesantren belum menerbitkan keputusan untuk pengajuan ini. Nilai dan keputusan draft tidak ditampilkan di portal wali.
          </p>
        </Alert>
      )}
    </article>
  );
}
