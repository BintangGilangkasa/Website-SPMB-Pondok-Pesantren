import React from 'react';
import Button from './Button';

export default function FilterBar({
  onApply,
  onReset,
  applyText = 'Cari / Terapkan',
  resetText = 'Reset',
  children,
  className = '',
}) {
  return (
    <div className={`space-y-3 rounded-2xl border border-border-super-admin bg-surface-super-admin p-4 shadow-xs ${className}`.trim()}>
      <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-12">
        <div className="grid grid-cols-1 items-end gap-4 sm:col-span-9 sm:grid-cols-12 lg:col-span-10">
          {children}
        </div>

        <div className="flex items-center gap-2 sm:col-span-3 lg:col-span-2">
          <Button
            variant="secondary"
            size="md"
            onClick={onApply}
            className="flex-1 bg-surface-super-admin text-muted-super-admin hover:bg-surface-accent-super-admin"
          >
            {applyText}
          </Button>
          <Button
            variant="ghost"
            size="md"
            onClick={onReset}
            className="px-3 text-muted-super-admin hover:text-error-hover-super-admin"
          >
            {resetText}
          </Button>
        </div>
      </div>
    </div>
  );
}
