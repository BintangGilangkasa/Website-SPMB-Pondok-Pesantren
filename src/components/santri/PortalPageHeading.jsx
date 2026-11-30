export default function PortalPageHeading({ eyebrow = 'PORTAL WALI', title, description, action }) {
  return (
    <div className="flex flex-col gap-4 border-b border-landing-border pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-landing-brand">{eyebrow}</p>
        <h1 className="mt-1 text-2xl font-bold leading-tight text-landing-ink sm:text-3xl">
          {title}
        </h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-6 text-landing-muted">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
