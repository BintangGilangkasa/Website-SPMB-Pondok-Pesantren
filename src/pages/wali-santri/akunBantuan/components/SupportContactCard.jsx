import { Mail, MessageCircle, ShieldCheck } from 'lucide-react';

function getWhatsAppUrl(phone) {
  const digits = phone?.replace(/\D/g, '');
  if (!digits) return '';
  const internationalDigits = digits.startsWith('0') ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${internationalDigits}`;
}

export default function SupportContactCard({ institution }) {
  const whatsappUrl = getWhatsAppUrl(institution.contactPhone);
  const emailUrl = institution.contactEmail
    ? `mailto:${institution.contactEmail}?subject=${encodeURIComponent('Bantuan akun Portal Wali Santri')}`
    : '';

  return (
    <section id="kontak-bantuan" aria-labelledby="support-contact-title" className="scroll-mt-6 rounded-2xl border border-landing-border bg-white p-5 sm:p-6">
      <div>
        <p className="text-xs font-semibold text-landing-brand">Butuh bantuan?</p>
        <h2 id="support-contact-title" className="mt-1 text-lg font-bold text-landing-ink">Hubungi pesantren</h2>
        <p className="mt-1 text-sm leading-6 text-landing-muted">Pilih kontak yang tersedia untuk menanyakan akses atau informasi portal.</p>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-14 min-w-0 items-center justify-start gap-3 rounded-lg bg-primary-portal-santri px-4 py-2 text-left text-white hover:bg-landing-brand-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-portal-santri"
          >
            <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-sm font-semibold">WhatsApp pesantren</span>
              <span className="block break-words text-xs text-white">{institution.contactPhone}</span>
            </span>
          </a>
        ) : (
          <p className="rounded-lg border border-dashed border-landing-border p-3 text-xs leading-5 text-landing-muted">Kontak WhatsApp belum dicantumkan.</p>
        )}
        {emailUrl ? (
          <a
            href={emailUrl}
            className="inline-flex min-h-14 min-w-0 items-center justify-start gap-3 rounded-lg border border-landing-border bg-white px-4 py-2 text-left text-landing-ink hover:bg-landing-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-brand"
          >
            <Mail className="h-4 w-4 shrink-0 text-landing-brand" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block text-sm font-semibold">Kirim email</span>
              <span className="block break-words text-xs text-landing-muted">{institution.contactEmail}</span>
            </span>
          </a>
        ) : (
          <p className="rounded-lg border border-dashed border-landing-border p-3 text-xs leading-5 text-landing-muted">Email bantuan belum dicantumkan.</p>
        )}
      </div>

      <div className="mt-4 flex items-start gap-2 rounded-xl bg-landing-paper p-3">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-landing-brand" aria-hidden="true" />
        <p className="text-xs leading-5 text-landing-muted">
          Sertakan email akun dan nomor pengajuan jika tersedia. Jangan kirim kata sandi atau kode OTP.
        </p>
      </div>
      <p className="mt-3 text-[11px] leading-5 text-landing-muted">
        Kontak ini mengikuti informasi pesantren yang tersedia di portal.
      </p>
    </section>
  );
}
