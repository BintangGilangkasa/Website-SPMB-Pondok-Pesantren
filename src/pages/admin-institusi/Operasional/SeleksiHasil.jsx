import React, { useMemo, useState } from 'react';
import { CalendarPlus, Check, Pencil, Send } from 'lucide-react';
import {
  Alert,
  Badge,
  Button,
  Input,
  PageHeader,
  SectionCard,
  Select,
  StatCard,
  Tabs,
  Textarea,
} from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { useAdmissionWorkspace } from '@/hooks/useAdmissionWorkspace';
import { formatShortTimestamp } from '@/utils/formatDate';
import { hasAdminPermission } from '../../../utils/adminPermissions';

const TABS = [
  { id: 'schedule', label: 'Jadwal' },
  { id: 'participants', label: 'Peserta & nilai' },
  { id: 'decisions', label: 'Keputusan' },
  { id: 'history', label: 'Riwayat publikasi' },
];
const EMPTY_SCHEDULE = { title: '', offering: 'MTs · Baru', date: '', time: '', location: '', required: true, status: 'Terjadwal' };

export default function SeleksiHasil() {
  const { user } = useAuth();
  const [workspace, updateWorkspace] = useAdmissionWorkspace(user?.tenant);
  const [activeTab, setActiveTab] = useState('schedule');
  const [scheduleForm, setScheduleForm] = useState(EMPTY_SCHEDULE);
  const [editingScheduleId, setEditingScheduleId] = useState('');
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [correctionApplicationId, setCorrectionApplicationId] = useState('');
  const [correctionReason, setCorrectionReason] = useState('');
  const [notice, setNotice] = useState(null);
  const canView = hasAdminPermission(user, 'selection:view');
  const canScore = hasAdminPermission(user, 'selection:score');
  const canDecide = hasAdminPermission(user, 'selection:decide');
  const canPublish = hasAdminPermission(user, 'selection:publish');
  const participants = useMemo(() => workspace.applications.filter((application) => application.status === 'Terverifikasi'), [workspace.applications]);
  const publishedParticipants = participants.filter((application) => workspace.results[application.id]?.published);

  const openNewSchedule = () => {
    setEditingScheduleId('');
    setScheduleForm({ ...EMPTY_SCHEDULE });
    setShowScheduleForm(true);
  };

  const openEditSchedule = (schedule) => {
    setEditingScheduleId(schedule.id);
    setScheduleForm({ ...schedule });
    setShowScheduleForm(true);
  };

  const saveSchedule = (event) => {
    event.preventDefault();
    if (!canDecide || !scheduleForm.title.trim() || !scheduleForm.date) return;
    const timestamp = formatShortTimestamp();
    const next = { ...scheduleForm, id: editingScheduleId || `SEL-${Date.now()}` };
    updateWorkspace((current) => ({
      ...current,
      schedules: editingScheduleId
        ? current.schedules.map((schedule) => schedule.id === editingScheduleId ? next : schedule)
        : [...current.schedules, next],
      selectionHistory: [...(current.selectionHistory ?? []), { date: timestamp, label: `${editingScheduleId ? 'Jadwal diperbarui' : 'Jadwal ditambahkan'}: ${next.title} · ${next.offering}` }],
    }));
    setShowScheduleForm(false);
    setNotice({ type: 'success', text: `Jadwal seleksi berhasil ${editingScheduleId ? 'diperbarui' : 'ditambahkan'} di draft lokal.` });
  };

  const updateScore = (applicationId, score) => {
    if (!canScore) return;
    const parsedScore = score === '' ? null : Math.min(100, Math.max(0, Number(score)));
    updateWorkspace((current) => ({
      ...current,
      results: { ...current.results, [applicationId]: { ...(current.results[applicationId] ?? { decision: 'Menunggu Keputusan', published: false }), score: parsedScore } },
    }));
  };

  const updateDecision = (application, decision) => {
    if (!canDecide) return;
    const previous = workspace.results[application.id] ?? { score: null, decision: 'Menunggu Keputusan', published: false };
    if (previous.published) {
      setNotice({ type: 'error', text: 'Hasil yang sudah diumumkan tidak dapat diedit di sini. Gunakan prosedur koreksi hasil dengan audit.' });
      return;
    }
    const capacity = workspace.capacities.find((item) => item.offering === application.offering);
    const acceptedCount = Object.entries(workspace.results).filter(([id, result]) => id !== application.id && workspace.applications.find((candidate) => candidate.id === id)?.offering === application.offering && result.decision === 'Diterima').length;
    const available = capacity ? capacity.quota - capacity.confirmed - capacity.reserved : 0;
    const alreadyReservedForThisDecision = previous.decision === 'Diterima';
    if (decision === 'Diterima' && !alreadyReservedForThisDecision && acceptedCount >= available) {
      setNotice({ type: 'error', text: `Keputusan belum dapat ditetapkan: kapasitas ${application.offering} tidak mencukupi.` });
      return;
    }
    const timestamp = formatShortTimestamp();
    updateWorkspace((current) => ({
      ...current,
      results: { ...current.results, [application.id]: { ...previous, decision, published: false } },
      selectionHistory: [...(current.selectionHistory ?? []), { date: timestamp, label: `Keputusan draft ${application.id}: ${decision}` }],
    }));
    setNotice({ type: 'success', text: `Keputusan ${application.childName} disimpan sebagai draft. Belum diumumkan.` });
  };

  const publishResults = () => {
    if (!canPublish) return;
    const prepared = participants.filter((application) => {
      const result = workspace.results[application.id];
      return result && !result.published && ['Diterima', 'Tidak Diterima'].includes(result.decision);
    });
    if (!prepared.length) {
      setNotice({ type: 'info', text: 'Belum ada keputusan draft yang siap dipublikasikan.' });
      return;
    }
    const timestamp = formatShortTimestamp();
    updateWorkspace((current) => {
      const results = { ...current.results };
      let reRegistrations = [...current.reRegistrations];
      let capacities = current.capacities.map((capacity) => ({ ...capacity }));
      const history = [...(current.selectionHistory ?? [])];
      prepared.forEach((application) => {
        const result = results[application.id];
        results[application.id] = { ...result, published: true };
        history.push({ date: timestamp, label: `Hasil ${application.id} diumumkan: ${result.decision}` });
        if (result.decision === 'Diterima' && !reRegistrations.some((item) => item.applicationId === application.id)) {
          reRegistrations.push({ applicationId: application.id, status: 'Menunggu Dokumen', paymentStatus: 'Menunggu Pembayaran', documents: [{ name: 'Surat pernyataan', status: 'Belum diunggah' }, { name: 'Bukti kesehatan', status: 'Belum diunggah' }], note: '', dueDate: '2026-11-30' });
          capacities = capacities.map((capacity) => capacity.offering === application.offering ? { ...capacity, reserved: capacity.reserved + 1 } : capacity);
        }
      });
      return {
        ...current,
        results,
        reRegistrations,
        capacities,
        applications: current.applications.map((application) => results[application.id] ? { ...application, result: results[application.id].decision } : application),
        selectionHistory: history,
      };
    });
    setNotice({ type: 'success', text: `${prepared.length} hasil dipublikasikan di workspace contoh. Kursi peserta diterima ditahan sampai daftar ulang selesai.` });
  };

  const requestPublishedCorrection = () => {
    const reason = correctionReason.trim();
    if (!canDecide || !correctionApplicationId || !reason) return;
    const date = formatShortTimestamp();
    const record = { applicationId: correctionApplicationId, reason, date, status: 'Menunggu prosedur koreksi' };
    updateWorkspace((current) => ({
      ...current,
      resultCorrectionRequests: [...(current.resultCorrectionRequests ?? []), record],
      selectionHistory: [...(current.selectionHistory ?? []), { date, label: 'Permintaan koreksi hasil ' + correctionApplicationId + ': ' + reason }],
    }));
    setCorrectionReason('');
    setCorrectionApplicationId('');
    setNotice({ type: 'success', text: 'Permintaan koreksi dicatat untuk audit. Hasil yang sudah diumumkan tidak berubah.' });
  };

  if (!canView) {
    return (
      <Alert variant="error" className="mx-auto max-w-7xl p-5">
        Akun ini tidak memiliki izin melihat data seleksi.
      </Alert>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-10 text-ink-super-admin">
      <PageHeader
        variant="module"
        code="BO-03 · SELEKSI & HASIL"
        title="Seleksi dan hasil"
        description="Atur jadwal, nilai, keputusan, dan publikasi. Ujian dapat bersifat opsional dan hasil tetap terpisah dari verifikasi administrasi."
        actions={canPublish && (
          <Button variant="primary" size="lg" onClick={publishResults}>
            <Send className="h-4 w-4" aria-hidden="true" /> Publikasikan hasil draft
          </Button>
        )}
      />
      <Alert variant="info" role="note" className="text-xs">
        Data contoh untuk pratinjau alur seleksi. Keputusan diterima memeriksa sisa kapasitas dan hanya hasil draft yang dapat diubah.
      </Alert>
      {notice && (
        <Alert
          variant={notice.type === 'error' ? 'error' : notice.type === 'success' ? 'success' : 'info'}
          role={notice.type === 'error' ? 'alert' : 'status'}
          message={notice.text}
        />
      )}

      <Tabs
        items={TABS}
        value={activeTab}
        onChange={setActiveTab}
        ariaLabel="Bagian seleksi"
        variant="underline"
        idPrefix="selection-tab"
        panelIdPrefix="selection-panel"
      />

      {activeTab === 'schedule' && (
        <div id="selection-panel-schedule" role="tabpanel" aria-labelledby="selection-tab-schedule" className="space-y-4">
          <SectionCard
            title="Jadwal seleksi"
            description="Jadwal boleh berlangsung setelah penutupan pendaftaran baru."
            actions={canDecide && (
              <Button variant="secondary" size="lg" onClick={openNewSchedule} className="px-3">
                <CalendarPlus className="h-4 w-4" aria-hidden="true" /> Tambah jadwal
              </Button>
            )}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-sm">
                <thead className="bg-surface-muted-super-admin text-xs text-muted-super-admin">
                  <tr>
                    <th className="px-4 py-3">Kegiatan</th>
                    <th className="px-4 py-3">Offering</th>
                    <th className="px-4 py-3">Tanggal &amp; waktu</th>
                    <th className="px-4 py-3">Lokasi</th>
                    <th className="px-4 py-3">Kewajiban</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3"><span className="sr-only">Aksi</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-super-admin">
                  {workspace.schedules.map((schedule) => (
                    <tr key={schedule.id}>
                      <td className="px-4 py-3 font-semibold">{schedule.title}</td>
                      <td className="px-4 py-3">{schedule.offering}</td>
                      <td className="whitespace-nowrap px-4 py-3">{schedule.date} · {schedule.time}</td>
                      <td className="px-4 py-3">{schedule.location}</td>
                      <td className="px-4 py-3">{schedule.required ? 'Wajib' : 'Opsional'}</td>
                      <td className="px-4 py-3"><Badge variant={schedule.status} size="md" shape="rounded">{schedule.status}</Badge></td>
                      <td className="px-4 py-3">
                        {canDecide && (
                          <Button variant="outline" size="icon" onClick={() => openEditSchedule(schedule)} aria-label={`Edit jadwal ${schedule.title}`}>
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>

          {showScheduleForm && (
            <SectionCard title={editingScheduleId ? 'Edit jadwal' : 'Tambah jadwal'} description="Simpan perubahan pada draft lokal.">
              <form onSubmit={saveSchedule} className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
                <Input label="Nama kegiatan" variant="admin" size="lg" value={scheduleForm.title} onChange={(event) => setScheduleForm((current) => ({ ...current, title: event.target.value }))} required />
                <Select label="Offering" variant="admin" value={scheduleForm.offering} onChange={(event) => setScheduleForm((current) => ({ ...current, offering: event.target.value }))} options={workspace.capacities.map((item) => item.offering)} />
                <Input label="Tanggal" type="date" variant="admin" size="lg" value={scheduleForm.date} onChange={(event) => setScheduleForm((current) => ({ ...current, date: event.target.value }))} required />
                <Input label="Waktu" variant="admin" size="lg" value={scheduleForm.time} onChange={(event) => setScheduleForm((current) => ({ ...current, time: event.target.value }))} placeholder="08.00–10.00" />
                <Input label="Lokasi" variant="admin" size="lg" value={scheduleForm.location} onChange={(event) => setScheduleForm((current) => ({ ...current, location: event.target.value }))} />
                <Select label="Ujian wajib?" variant="admin" value={String(scheduleForm.required)} onChange={(event) => setScheduleForm((current) => ({ ...current, required: event.target.value === 'true' }))} options={[{ value: 'true', label: 'Wajib' }, { value: 'false', label: 'Opsional' }]} />
                <div className="flex flex-wrap gap-2 sm:col-span-2">
                  <Button type="submit" variant="primary" size="lg" disabled={!canDecide}>
                    <Check className="h-4 w-4" aria-hidden="true" /> Simpan jadwal
                  </Button>
                  <Button variant="secondary" size="lg" onClick={() => setShowScheduleForm(false)}>Batal</Button>
                </div>
              </form>
            </SectionCard>
          )}
        </div>
      )}

      {activeTab === 'participants' && (
        <div id="selection-panel-participants" role="tabpanel" aria-labelledby="selection-tab-participants">
          <SectionCard title="Peserta dan nilai" description="Peserta berasal dari pengajuan yang administrasinya sudah terverifikasi. Nilai ujian tidak wajib untuk semua jalur.">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-surface-muted-super-admin text-xs text-muted-super-admin">
                  <tr>
                    <th className="px-4 py-3">Nomor pendaftaran</th>
                    <th className="px-4 py-3">Nama anak</th>
                    <th className="px-4 py-3">Offering</th>
                    <th className="px-4 py-3">Nilai (0–100)</th>
                    <th className="px-4 py-3">Keputusan</th>
                    <th className="px-4 py-3">Publikasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-super-admin">
                  {participants.map((application) => {
                    const result = workspace.results[application.id] ?? { score: '', decision: 'Menunggu Keputusan', published: false };
                    return (
                      <tr key={application.id}>
                        <td className="px-4 py-3 font-semibold">{application.id}</td>
                        <td className="px-4 py-3">{application.childName}</td>
                        <td className="px-4 py-3">{application.offering}</td>
                        <td className="px-4 py-3">
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            step="0.01"
                            variant="admin"
                            size="lg"
                            value={result.score ?? ''}
                            onChange={(event) => updateScore(application.id, event.target.value)}
                            disabled={!canScore || result.published}
                            aria-label={`Nilai ${application.childName}`}
                            wrapperClassName="w-28"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <Select
                            label={`Keputusan ${application.childName}`}
                            variant="admin"
                            value={result.decision}
                            onChange={(event) => updateDecision(application, event.target.value)}
                            disabled={!canDecide || result.published}
                            options={[
                              { value: 'Menunggu Keputusan', label: 'Menunggu keputusan' },
                              { value: 'Diterima', label: 'Diterima' },
                              { value: 'Tidak Diterima', label: 'Tidak diterima' },
                            ]}
                            wrapperClassName="min-w-44"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={result.published ? 'Diumumkan' : result.decision} size="md" shape="rounded">
                            {result.published ? 'Diumumkan' : result.decision}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </div>
      )}

      {activeTab === 'decisions' && (
        <div id="selection-panel-decisions" role="tabpanel" aria-labelledby="selection-tab-decisions" className="space-y-4">
          <SectionCard title="Ringkasan keputusan" description="Penetapan kelulusan terpisah dari nilai dan administrasi. Hasil baru terlihat setelah dipublikasikan.">
            <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
              {['Diterima', 'Tidak Diterima', 'Menunggu Keputusan', 'Diumumkan'].map((status) => {
                const count = participants.filter((application) => {
                  const result = workspace.results[application.id];
                  return status === 'Diumumkan' ? result?.published : (result?.decision ?? 'Menunggu Keputusan') === status;
                }).length;
                return <StatCard key={status} label={status} value={count} className="rounded-lg bg-white" />;
              })}
            </div>
          </SectionCard>

          <SectionCard title="Kapasitas offering" description="Keputusan diterima hanya tersedia selama kapasitas masih cukup.">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="bg-surface-muted-super-admin text-xs text-muted-super-admin">
                  <tr>
                    <th className="px-4 py-3">Offering</th>
                    <th className="px-4 py-3">Kuota</th>
                    <th className="px-4 py-3">Reserved</th>
                    <th className="px-4 py-3">Confirmed</th>
                    <th className="px-4 py-3">Tersedia</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-super-admin">
                  {workspace.capacities.map((capacity) => (
                    <tr key={capacity.offering}>
                      <td className="px-4 py-3 font-semibold">{capacity.offering}</td>
                      <td className="px-4 py-3">{capacity.quota}</td>
                      <td className="px-4 py-3">{capacity.reserved}</td>
                      <td className="px-4 py-3">{capacity.confirmed}</td>
                      <td className="px-4 py-3 font-bold">{Math.max(capacity.quota - capacity.reserved - capacity.confirmed, 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>

          <SectionCard title="Permintaan koreksi hasil" description="Hasil yang sudah diumumkan tidak dapat diedit langsung. Catat alasan agar permintaan masuk riwayat audit.">
            {canDecide && (
              <div className="grid gap-3 border-b border-border-super-admin p-4 sm:grid-cols-[minmax(14rem,1fr)_minmax(16rem,2fr)_auto]">
                <Select
                  label="Hasil yang diumumkan"
                  variant="admin"
                  value={correctionApplicationId}
                  onChange={(event) => setCorrectionApplicationId(event.target.value)}
                  options={[
                    { value: '', label: 'Pilih peserta' },
                    ...publishedParticipants.map((application) => ({ value: application.id, label: `${application.id} · ${application.childName}` })),
                  ]}
                />
                <Textarea
                  label="Alasan koreksi"
                  value={correctionReason}
                  onChange={(event) => setCorrectionReason(event.target.value)}
                  rows={2}
                  required
                  variant="admin"
                  size="md"
                  placeholder="Wajib menjelaskan dasar koreksi"
                />
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={requestPublishedCorrection}
                  disabled={!correctionApplicationId || !correctionReason.trim()}
                  className="self-end"
                >
                  Catat permintaan
                </Button>
              </div>
            )}
            <ol className="divide-y divide-border-super-admin">
              {(workspace.resultCorrectionRequests ?? []).length ? [...workspace.resultCorrectionRequests].reverse().map((item, index) => (
                <li key={`${item.applicationId}-${index}`} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-sm"><strong>{item.applicationId}</strong> · {item.reason}</span>
                  <span className="text-xs text-muted-super-admin">{item.date} · {item.status}</span>
                </li>
              )) : (
                <li className="px-4 py-5 text-sm text-muted-super-admin">Belum ada permintaan koreksi hasil.</li>
              )}
            </ol>
          </SectionCard>
        </div>
      )}

      {activeTab === 'history' && (
        <div id="selection-panel-history" role="tabpanel" aria-labelledby="selection-tab-history">
          <SectionCard title="Riwayat perubahan seleksi" description="Jejak jadwal, keputusan draft, dan publikasi hasil.">
            <ol className="divide-y divide-border-super-admin">
              {[...(workspace.selectionHistory ?? [])].slice().reverse().map((item, index) => (
                <li key={`${item.date}-${index}`} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-sm">{item.label}</span>
                  <time className="text-xs text-muted-super-admin">{item.date}</time>
                </li>
              ))}
            </ol>
          </SectionCard>
        </div>
      )}
    </div>
  );
}
