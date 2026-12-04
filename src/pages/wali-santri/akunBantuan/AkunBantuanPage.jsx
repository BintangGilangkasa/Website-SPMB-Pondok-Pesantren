import { useState } from 'react';
import { KeyRound, MessageCircle, UserRound } from 'lucide-react';
import { Alert, PageHeader, Tabs } from '@/components/ui';
import { landingPageData } from '@/data/landingPageData';
import { useAuth } from '@/hooks/useAuth';
import {
  AccountProfileCard,
  EmailUpdateCard,
  HelpFaq,
  HelpShortcutGrid,
  PasswordChangeCard,
  SupportContactCard,
} from './components';

const accountTabs = [
  { id: 'profil', label: 'Profil akun', icon: UserRound },
  { id: 'security', label: 'Keamanan akun', icon: KeyRound },
  { id: 'help', label: 'Bantuan', icon: MessageCircle },
];

export default function AkunBantuanPage() {
  const { user } = useAuth();
  const institution = landingPageData.institution;
  const [activeTab, setActiveTab] = useState(accountTabs[0].id);

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-10">
      <PageHeader
        variant="portal"
        eyebrow="CP-07 / PORTAL WALI"
        title="Akun & Bantuan"
        description="Periksa informasi akun dan temukan bantuan untuk menggunakan portal wali santri."
      />

      <Alert variant="info" showIcon role="note" className="text-ink-super-admin">
        Ini pratinjau antarmuka. Data profil mengikuti sesi lokal; perubahan, kode verifikasi email atau telepon, dan kata sandi belum dikirim atau disimpan.
      </Alert>

      <Tabs
        items={accountTabs}
        value={activeTab}
        onChange={setActiveTab}
        ariaLabel="Menu akun dan bantuan"
        variant="pills"
        fullWidth
        idPrefix="account-tab"
        panelIdPrefix="account-panel"
        className="flex-nowrap overflow-x-auto overscroll-x-contain border-landing-border rounded-xl"
      />

      <div>
        {accountTabs.map(({ id }) => (
          <section
            key={id}
            id={`account-panel-${id}`}
            role="tabpanel"
            aria-labelledby={`account-tab-${id}`}
            tabIndex={0}
            hidden={activeTab !== id}
            className="focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-landing-brand"
          >
            {id === 'profil' && <AccountProfileCard user={user} institutionName={institution.name} />}
            {id === 'security' && (
              <div className="grid gap-4 xl:grid-cols-2 xl:items-start">
                <EmailUpdateCard currentEmail={user?.email || ''} />
                {activeTab === 'security' && <PasswordChangeCard />}
              </div>
            )}
            {id === 'help' && (
              <div className="space-y-5">
                <SupportContactCard institution={institution} />
                <HelpShortcutGrid />
                <HelpFaq />
              </div>
            )}
          </section>
        ))}
      </div>

      <p className="border-t border-landing-border pt-4 text-xs leading-5 text-landing-muted">
        Untuk menjaga keamanan akun, jangan bagikan kata sandi atau kode OTP kepada siapa pun.
      </p>
    </div>
  );
}
