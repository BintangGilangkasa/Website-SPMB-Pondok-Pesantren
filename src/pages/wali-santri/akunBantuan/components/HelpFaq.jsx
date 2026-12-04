import { Link } from 'react-router-dom';
import { Accordion } from '@/components/ui';

const questions = [
  {
    question: 'Saya lupa kata sandi. Bagaimana cara masuk?',
    answer: (
      <p>
        Hubungi pesantren melalui kontak di atas untuk meminta bantuan akses. Jangan kirim kata sandi lama atau kode OTP melalui pesan.
      </p>
    ),
  },
  {
    question: 'Bagaimana memperbarui nama atau email akun?',
    answer: (
      <p>
        Nama dan nomor telepon dapat diperiksa pada pratinjau halaman profil. Perubahan tidak tersimpan. Untuk email, layanan perlu mengirim kode verifikasi sebelum alamat masuk diganti.
      </p>
    ),
  },
  {
    question: 'Di mana saya bisa melihat status pendaftaran?',
    answer: (
      <p>
        Buka <Link className="font-semibold text-landing-brand underline underline-offset-2" to="/wali-santri/pendaftaran">halaman Pendaftaran</Link> untuk memeriksa data dan berkas. Jadwal dan keputusan seleksi tersedia di <Link className="font-semibold text-landing-brand underline underline-offset-2" to="/wali-santri/seleksi-pengumuman">Seleksi & Pengumuman</Link>.
      </p>
    ),
  },
  {
    question: 'Apa yang perlu disiapkan saat menanyakan pembayaran?',
    answer: (
      <p>
        Periksa <Link className="font-semibold text-landing-brand underline underline-offset-2" to="/wali-santri/tagihan-pembayaran">Tagihan & Pembayaran</Link>, lalu sertakan nomor pengajuan dan tanggal transaksi jika tersedia. Jangan kirim PIN, kata sandi, atau kode OTP.
      </p>
    ),
  },
];

export default function HelpFaq() {
  return (
    <section aria-labelledby="help-faq-title" className="space-y-3">
      <div>
        <h2 id="help-faq-title" className="text-lg font-bold text-landing-ink">Pertanyaan umum</h2>
        <p className="mt-1 text-sm text-landing-muted">Jawaban singkat untuk kendala akun dan penggunaan portal.</p>
      </div>

      <Accordion items={questions} variant="portal" allowMultiple />
    </section>
  );
}
