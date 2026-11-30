import React from 'react';
import { Badge, Button } from '@/components/ui';

export default function TabIntegrationSettings({ integrations, onRefreshHealth, onToggleIntegration }) {
  return (
    <div className="bg-surface-super-admin rounded-2xl p-6 border border-border-super-admin shadow-xs space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-ink-super-admin">
            Status Service &amp; Gateway Integrasi
          </h3>
          <p className="text-xs text-muted-super-admin mt-0.5">
            Status ini adalah konfigurasi lokal prototipe; tindakan di sini belum mematikan atau menguji layanan eksternal.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={onRefreshHealth}
          className="text-xs bg-surface-super-admin border-border-super-admin"
        >
            Periksa konfigurasi
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {integrations.map((item) => (
          <div key={item.id} className="bg-surface-super-admin p-4 rounded-xl border border-border-super-admin space-y-3">
            <div className="flex items-start justify-between border-b border-border-super-admin pb-2">
              <div>
                <h4 className="text-xs font-bold text-ink-super-admin">{item.name}</h4>
                <span className="text-[10px] text-muted-super-admin block">{item.provider}</span>
              </div>
              <Badge variant={item.enabled === false ? 'TERTANGGUHKAN' : item.status === 'TERHUBUNG' ? 'AKTIF' : 'Perhatian'}>
                {item.enabled === false ? 'NONAKTIF' : item.status}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div>
                <span className="text-muted-super-admin block">Lingkungan (Environment)</span>
                <span className="font-semibold text-ink-super-admin">{item.environment}</span>
              </div>
              <div>
                <span className="text-muted-super-admin block">Versi API</span>
                <span className="font-semibold text-ink-super-admin font-mono">{item.apiVersion}</span>
              </div>
            </div>

            <div className="text-[10px] text-muted-super-admin pt-1">
              Pengecekan Terakhir: <span className="font-semibold">{item.lastHealthCheck}</span>
            </div>
            <button
              type="button"
              aria-pressed={item.enabled !== false}
              onClick={() => onToggleIntegration?.(item.id, item.enabled === false)}
              className={`min-h-10 w-full rounded-lg border px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-super-admin ${item.enabled === false ? 'border-border-super-admin text-ink-super-admin hover:bg-surface-muted-super-admin' : 'border-primary-super-admin bg-info-surface text-primary-super-admin hover:bg-surface-accent-super-admin'}`}
            >
              {item.enabled === false ? 'Aktifkan konfigurasi lokal' : 'Nonaktifkan konfigurasi lokal'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
