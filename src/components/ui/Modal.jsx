import React from 'react';
import { X } from 'lucide-react';
import { useDialogFocus } from '../../hooks/useDialogFocus';

const SIZE_CLASSES = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-xl',
};

export default function Modal({
  isOpen,
  onClose,
  title,
  description,
  size = 'md',
  showCloseButton = true,
  closeLabel = 'Tutup',
  children,
  footer,
}) {
  const titleId = React.useId();
  const modalRef = useDialogFocus(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay-super-admin/50 p-3 backdrop-blur-xs sm:p-4">
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        className="absolute inset-0 cursor-default"
      />
      <section
        ref={modalRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative z-10 flex max-h-[90dvh] w-full ${SIZE_CLASSES[size] || SIZE_CLASSES.md} flex-col overflow-hidden rounded-2xl border border-border-super-admin bg-surface-super-admin shadow-xl`}
      >
        {(title || showCloseButton) && (
          <header className="flex items-start justify-between gap-4 p-5 pb-3">
            <div className="min-w-0">
              {title && (
                <h3 id={titleId} className="font-sans text-base font-bold text-ink-super-admin">
                  {title}
                </h3>
              )}
              {description && (
                <p className="mt-1 text-xs leading-relaxed text-muted-super-admin">{description}</p>
              )}
            </div>
            {showCloseButton && (
              <button
                type="button"
                onClick={onClose}
                aria-label={closeLabel}
                className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg border border-border-super-admin text-ink-super-admin hover:bg-surface-muted-super-admin focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </header>
        )}

        {children && <div className="flex-1 overflow-y-auto px-5 py-2">{children}</div>}

        {footer && (
          <footer className="flex flex-wrap justify-end gap-2 border-t border-border-super-admin px-5 py-4">
            {footer}
          </footer>
        )}
      </section>
    </div>
  );
}
