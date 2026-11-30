import { Building2 } from 'lucide-react';

function DashboardIllustration({ brand, brandDetail, brandIcon: BrandIcon, features }) {
  return (
    <section aria-labelledby="auth-dashboard-title" className="mt-8 w-full max-w-[34rem] self-center rounded-2xl border border-border-super-admin bg-white p-4 text-ink-super-admin shadow-xl shadow-blue-950/15 sm:p-5">
      <header className="flex items-center justify-between gap-4 border-b border-border-super-admin pb-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-info-surface text-primary-super-admin"><BrandIcon className="h-4 w-4" aria-hidden="true" /></span>
          <span className="min-w-0">
            <span id="auth-dashboard-title" className="block truncate text-xs font-bold">{brand} Console</span>
            <span className="mt-0.5 block truncate text-[10px] text-muted-super-admin">{brandDetail}</span>
          </span>
        </div>
        <span aria-hidden="true" className="flex shrink-0 gap-1.5">
          <span className="h-2 w-2 rounded-full bg-error-border" />
          <span className="h-2 w-2 rounded-full bg-warning-border" />
          <span className="h-2 w-2 rounded-full bg-success-border" />
        </span>
      </header>

      <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1.2fr)_minmax(7rem,0.8fr)]">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted-super-admin">Modul di console</p>
          <ul className="mt-2 divide-y divide-border-super-admin">
            {features.map(({ title: featureTitle, description: featureDescription }) => (
              <li key={featureTitle} className="py-2.5 first:pt-1 last:pb-1">
                <p className="text-xs font-semibold leading-4 text-ink-super-admin">{featureTitle}</p>
                {featureDescription && <p className="mt-0.5 text-[10px] leading-4 text-muted-super-admin">{featureDescription}</p>}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-info-border bg-info-surface p-3">
          <p className="text-[10px] font-semibold text-info-foreground">Alur operasional</p>
          <svg viewBox="0 0 180 104" className="mt-2 h-24 w-full" fill="none" aria-hidden="true">
            <path d="M8 85H172M8 57H172M8 29H172" stroke="#BFDBFE" strokeWidth="1" />
            <path d="M8 76C29 69 31 51 52 55C72 59 74 70 95 48C114 28 122 41 137 30C151 20 160 24 172 12" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
            <path d="M8 76C29 69 31 51 52 55C72 59 74 70 95 48C114 28 122 41 137 30C151 20 160 24 172 12V94H8V76Z" fill="url(#auth-area-fill)" />
            <defs>
              <linearGradient id="auth-area-fill" x1="90" y1="12" x2="90" y2="94" gradientUnits="userSpaceOnUse">
                <stop stopColor="#2563EB" stopOpacity=".18" />
                <stop offset="1" stopColor="#2563EB" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
          <div aria-hidden="true" className="mt-1 flex h-1.5 gap-1 overflow-hidden rounded-full bg-white">
            <span className="w-1/3 rounded-full bg-primary-super-admin" />
            <span className="w-1/4 rounded-full bg-info-border" />
            <span className="w-1/5 rounded-full bg-info-border" />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function AuthSplitLayout({
  brand = 'SPMB',
  brandDetail,
  brandIcon: BrandIcon = Building2,
  brandImage,
  brandImageAlt = '',
  eyebrow,
  title,
  description,
  panelEyebrow,
  panelTitle,
  panelDescription,
  features = [],
  footer,
  children,
}) {
  return (
    <div className="min-h-dvh bg-background-super-admin font-sans text-ink-super-admin md:p-4">
      <div className="mx-auto grid min-h-dvh max-w-[1440px] bg-surface-super-admin md:min-h-[calc(100dvh-2rem)] md:grid-cols-2 md:gap-2 md:rounded-[26px] md:border md:border-border-super-admin md:p-2 md:shadow-sm">
        <section className="flex min-h-dvh flex-col px-5 py-5 sm:px-9 md:min-h-0 md:px-6 md:py-7 xl:px-16 xl:py-10">
          <header className="flex min-h-12 items-center">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-info-surface text-primary-super-admin">
                {brandImage
                  ? <img src={brandImage} alt={brandImageAlt} className="h-full w-full object-contain p-2" />
                  : <BrandIcon className="h-5 w-5" aria-hidden="true" />}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-base font-bold leading-tight text-ink-super-admin">{brand}</span>
                {brandDetail && <span className="mt-0.5 block truncate text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-super-admin">{brandDetail}</span>}
              </span>
            </div>
          </header>

          <main className="mx-auto flex w-full max-w-[27rem] flex-1 flex-col justify-center py-10 sm:py-14 md:py-10">
            <div className="mb-7">
              {eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-primary-super-admin">{eyebrow}</p>}
              <h1 className="text-2xl font-bold leading-tight tracking-tight text-ink-super-admin sm:text-3xl">{title}</h1>
              {description && <p className="mt-2 max-w-md text-sm leading-6 text-muted-super-admin">{description}</p>}
            </div>
            {children}
          </main>

          <footer className="mx-auto flex min-h-10 w-full max-w-[27rem] items-end text-[11px] leading-5 text-muted-super-admin">
            <span>© 2026 {footer}</span>
          </footer>
        </section>

        <aside className="relative m-2 hidden overflow-hidden rounded-[22px] bg-primary-super-admin p-6 text-white md:flex xl:p-12">
          <div aria-hidden="true" className="pointer-events-none absolute -right-36 -top-32 h-[34rem] w-[34rem] rounded-full border border-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full border border-white/10" />
          <div aria-hidden="true" className="pointer-events-none absolute right-10 top-10 h-24 w-24 rounded-3xl border border-white/10" />

          <div className="relative z-10 flex w-full flex-col">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-2 text-[11px] font-semibold tracking-wide text-white">
              <BrandIcon className="h-4 w-4" aria-hidden="true" />
              {panelEyebrow}
            </div>

            <div className="mt-8 max-w-xl xl:mt-12">
              <h2 className="max-w-[28ch] text-2xl font-semibold leading-snug tracking-tight xl:text-3xl">{panelTitle}</h2>
              <p className="mt-4 max-w-lg text-sm leading-7 text-white">{panelDescription}</p>
            </div>

            <DashboardIllustration brand={brand} brandDetail={brandDetail} brandIcon={BrandIcon} features={features} />

            <div className="mt-auto border-t border-white/20 pt-5">
              <div>
                <p className="text-xs font-semibold text-white">{brand}</p>
                <p className="mt-1 text-[11px] text-white">{brandDetail}</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
