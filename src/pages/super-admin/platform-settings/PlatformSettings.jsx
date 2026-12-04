import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Alert, Badge, Button, ModalConfirm, PageHeader, Tabs } from '@/components/ui';
import { TabAuditLogPolicy, TabGeneralSettings, TabIntegrationSettings, TabSecuritySettings } from '@/components/super-admin';
import { initialPlatformSettings } from '@/data/platformSettingsData';
import { getSuperAdminSettings, saveSuperAdminSettings } from '@/services/superAdminDataService';
import { Database, Lock, RotateCcw, Save, Server, Settings, Shield } from 'lucide-react';

const SETTINGS_TABS = [
  { id: 'general', label: 'Umum & Identitas', icon: Settings },
  { id: 'security', label: 'Keamanan & Akses', icon: Shield },
  { id: 'integrations', label: 'Integrasi & Gateway', icon: Server },
  { id: 'audit', label: 'Kebijakan Audit Log', icon: Database },
];
const validTabs = SETTINGS_TABS.map((tab) => tab.id);

function getJakartaTimestamp() {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${values.year}-${values.month}-${values.day} ${values.hour}:${values.minute} WIB`;
}

export default function PlatformSettings() {
  const [searchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const [settings, setSettings] = useState(getSuperAdminSettings);
  const [activeTab, setActiveTab] = useState(validTabs.includes(requestedTab) ? requestedTab : 'general');
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const handleSettingChange = (section, key, value) => {
    setSettings((current) => ({ ...current, [section]: { ...current[section], [key]: value } }));
    setFeedback({ type: '', message: '' });
  };

  const handleToggleIntegration = (integrationId, enabled) => {
    setSettings((current) => ({
      ...current,
      integrations: current.integrations.map((item) => item.id === integrationId ? { ...item, enabled } : item),
    }));
    setFeedback({ type: 'info', message: 'Saklar konfigurasi diubah. Simpan perubahan agar tersimpan di browser ini; layanan eksternal belum terpengaruh.' });
  };

  const handleRefreshHealth = () => {
    const updated = { ...settings, integrations: settings.integrations.map((item) => ({ ...item, lastHealthCheck: getJakartaTimestamp() })) };
    setSettings(updated);
    setFeedback({ type: 'info', message: 'Waktu pemeriksaan konfigurasi lokal diperbarui di draft. Simpan perubahan untuk menyimpannya; gateway eksternal tidak diuji.' });
  };

  const handleConfirmSave = () => {
    setShowSaveModal(false);
    setFeedback(saveSuperAdminSettings(settings)
      ? { type: 'success', message: 'Pengaturan tersimpan di browser ini. Perubahan belum dikirim ke server platform.' }
      : { type: 'error', message: 'Pengaturan tidak tersimpan. Periksa ruang penyimpanan browser dan coba lagi.' });
  };

  const handleConfirmReset = () => {
    setShowResetModal(false);
    if (saveSuperAdminSettings(initialPlatformSettings)) {
      setSettings(getSuperAdminSettings());
      setFeedback({ type: 'success', message: 'Pengaturan lokal dikembalikan ke nilai awal.' });
    } else {
      setFeedback({ type: 'error', message: 'Pengaturan tidak dapat direset karena penyimpanan browser gagal.' });
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-12 font-sans text-ink-super-admin">
      <PageHeader code="SA-05 / SUPER ADMIN TKI" role="PENGATURAN PLATFORM" title="Pengaturan Platform" description="Atur preferensi global dan konfigurasi integrasi simulasi platform.">
        <Badge variant="TERTANGGUHKAN" className="flex shrink-0 items-center gap-1.5 self-start border-border-super-admin bg-surface-super-admin px-3 py-1 text-xs text-muted-super-admin sm:self-auto"><Lock className="h-3.5 w-3.5" /><span>OTORITAS TINGGI</span></Badge>
      </PageHeader>

      {feedback.message && (
        <Alert
          variant={feedback.type === 'error' ? 'error' : feedback.type === 'success' ? 'success' : 'neutral'}
          role={feedback.type === 'error' ? 'alert' : 'status'}
          message={feedback.message}
        />
      )}

      <Tabs
        items={SETTINGS_TABS}
        value={activeTab}
        onChange={setActiveTab}
        ariaLabel="Pengaturan platform"
        variant="pills"
        idPrefix="settings-tab"
        panelIdPrefix="settings-panel"
      />

      {activeTab === 'general' && <TabGeneralSettings settings={settings.general} onChange={handleSettingChange} />}
      {activeTab === 'security' && <TabSecuritySettings settings={settings.security} onChange={handleSettingChange} />}
      {activeTab === 'integrations' && <TabIntegrationSettings integrations={settings.integrations} onRefreshHealth={handleRefreshHealth} onToggleIntegration={handleToggleIntegration} />}
      {activeTab === 'audit' && <TabAuditLogPolicy policies={settings.auditPolicies} onChange={handleSettingChange} />}

      <div className="flex flex-col items-center justify-between gap-4 border-t border-border-super-admin pt-4 sm:flex-row">
        <Button variant="ghost" size="lg" onClick={() => setShowResetModal(true)} className="text-muted-super-admin hover:text-error-foreground"><RotateCcw className="h-4 w-4" />Kembalikan ke default</Button>
        <Button variant="primary" size="lg" onClick={() => setShowSaveModal(true)} className="w-full px-6 sm:w-auto"><Save className="h-4 w-4" />Simpan perubahan</Button>
      </div>

      <p className="border-t border-border-super-admin pt-3 text-[11px] leading-relaxed text-muted-super-admin">Konfigurasi halaman ini tersimpan di localStorage browser. Kebijakan keamanan dan status gateway belum diterapkan ke server atau layanan eksternal.</p>

      <ModalConfirm
        isOpen={showSaveModal}
        onClose={() => setShowSaveModal(false)}
        onConfirm={handleConfirmSave}
        title="Simpan pengaturan lokal?"
        description="Pengaturan akan tersimpan di browser ini dan dapat dibaca halaman dashboard. Perubahan belum diterapkan pada server platform."
        confirmText="Simpan"
        cancelText="Batal"
        variant="primary"
      />
      <ModalConfirm
        isOpen={showResetModal}
        onClose={() => setShowResetModal(false)}
        onConfirm={handleConfirmReset}
        title="Kembalikan pengaturan ke default?"
        description="Perubahan pengaturan lokal akan dikembalikan ke nilai awal prototipe."
        confirmText="Reset pengaturan"
        cancelText="Batal"
        variant="danger"
      />
    </div>
  );
}
