  import React, { useMemo, useState } from 'react';
  import { Check, CircleAlert, FilePlus2, Pencil } from 'lucide-react';
  import {
    Alert,
    Badge,
    Button,
    DetailGrid,
    Drawer,
    EmptyTableRow,
    Input,
    Modal,
    PageHeader,
    SearchInput,
    SectionCard,
    Select,
    Tabs,
    Textarea,
  } from '@/components/ui';
  import { useAuth } from '@/hooks/useAuth';
  import { useAdmissionWorkspace } from '@/hooks/useAdmissionWorkspace';
  import { formatRupiah } from '@/utils/formatCurrency';
  import { formatShortTimestamp } from '@/utils/formatDate';
  import { hasAdminPermission } from '../../../utils/adminPermissions';

  const TABS = [
    { id: 'invoices', label: 'Tagihan' },
    { id: 'tariffs', label: 'Tarif' },
    { id: 'transactions', label: 'Transaksi' },
    { id: 'issues', label: 'Transaksi bermasalah' },
  ];

  const EMPTY_TARIFF = {
    type: '',
    scope: 'Per pengajuan',
    amount: '',
    currency: 'IDR',
    validFrom: '',
    validUntil: '',
    status: 'Aktif',
  };

  export default function PembayaranPlatform() {
    const { user } = useAuth();
    const [workspace, updateWorkspace] = useAdmissionWorkspace(user?.tenant);

    const [activeTab, setActiveTab] = useState('invoices');
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('Semua status');

    const [selectedInvoiceId, setSelectedInvoiceId] = useState('');
    const [showInvoiceForm, setShowInvoiceForm] = useState(false);
    const [invoiceForm, setInvoiceForm] = useState({
      applicationId: workspace.applications[0]?.id ?? '',
      tariffId: workspace.tariffs.find((tariff) => tariff.status === 'Aktif')?.id ?? '',
      dueDate: '',
      method: 'Transfer bank',
    });

    const [showTariffForm, setShowTariffForm] = useState(false);
    const [editingTariffId, setEditingTariffId] = useState('');
    const [tariffForm, setTariffForm] = useState({ ...EMPTY_TARIFF });

    const [issueNote, setIssueNote] = useState('');
    const [notice, setNotice] = useState(null);

    const canView = hasAdminPermission(user, 'payment:view');
    const canCreate = hasAdminPermission(user, 'payment:create');
    const canVerify = hasAdminPermission(user, 'payment:verify');

    const activeTariffs = useMemo(
      () => workspace.tariffs.filter((tariff) => tariff.status === 'Aktif'),
      [workspace.tariffs],
    );

    const selectedInvoice = workspace.invoices.find((invoice) => invoice.id === selectedInvoiceId);
    const selectedTariff = activeTariffs.find((tariff) => tariff.id === invoiceForm.tariffId);

    const filteredInvoices = useMemo(
      () =>
        workspace.invoices.filter((invoice) => {
          const query = search.trim().toLocaleLowerCase('id-ID');
          const matchesSearch =
            !query ||
            [
              invoice.id,
              invoice.applicationId,
              invoice.childName,
              invoice.type,
              invoice.transactionId,
            ].some((value) =>
              String(value ?? '').toLocaleLowerCase('id-ID').includes(query),
            );
          const matchesStatus = statusFilter === 'Semua status' || invoice.status === statusFilter;
          return matchesSearch && matchesStatus;
        }),
      [workspace.invoices, search, statusFilter],
    );

    const recordedTransactions = useMemo(
      () => workspace.invoices.filter((invoice) => invoice.transactionId),
      [workspace.invoices],
    );

    const issueInvoices = useMemo(
      () => workspace.invoices.filter((invoice) => invoice.status === 'Bermasalah'),
      [workspace.invoices],
    );

    const openInvoiceForm = () => {
      setInvoiceForm({
        applicationId: workspace.applications[0]?.id ?? '',
        tariffId: activeTariffs[0]?.id ?? '',
        dueDate: '',
        method: 'Transfer bank',
      });
      setShowInvoiceForm(true);
    };

    const openInvoiceDetail = (invoice) => {
      setSelectedInvoiceId(invoice.id);
      setIssueNote(invoice.issueNote ?? '');
    };

    const openNewTariff = () => {
      setEditingTariffId('');
      setTariffForm({ ...EMPTY_TARIFF });
      setShowTariffForm(true);
    };

    const openEditTariff = (tariff) => {
      setEditingTariffId(tariff.id);
      setTariffForm({ ...tariff });
      setShowTariffForm(true);
    };

    const saveTariff = (event) => {
      event.preventDefault();
      const parsedAmount = Number(tariffForm.amount);

      if (
        !canCreate ||
        !tariffForm.type.trim() ||
        !tariffForm.scope.trim() ||
        !Number.isFinite(parsedAmount) ||
        parsedAmount <= 0 ||
        !tariffForm.validFrom ||
        !tariffForm.validUntil
      ) {
        setNotice({
          type: 'error',
          text: 'Lengkapi seluruh data tarif dengan nominal lebih dari 0.',
        });
        return;
      }

      if (tariffForm.validFrom > tariffForm.validUntil) {
        setNotice({
          type: 'error',
          text: 'Tanggal mulai berlaku tidak boleh melebihi tanggal berakhir.',
        });
        return;
      }

      const nextTariff = {
        ...tariffForm,
        type: tariffForm.type.trim(),
        scope: tariffForm.scope.trim(),
        amount: parsedAmount,
        id: editingTariffId || `TAR-${Date.now()}`,
      };

      updateWorkspace((current) => ({
        ...current,
        tariffs: editingTariffId
          ? current.tariffs.map((tariff) =>
              tariff.id === editingTariffId ? nextTariff : tariff,
            )
          : [...current.tariffs, nextTariff],
        paymentHistory: [
          ...(current.paymentHistory ?? []),
          {
            date: formatShortTimestamp(),
            label: `${editingTariffId ? 'Tarif diperbarui' : 'Tarif ditambahkan'}: ${nextTariff.type} · ${formatRupiah(nextTariff.amount)}`,
          },
        ],
      }));

      setShowTariffForm(false);
      setNotice({
        type: 'success',
        text: 'Tarif tersimpan di workspace lokal. Tagihan yang sudah terbit tetap menyimpan nominal awal.',
      });
    };

    const createInvoice = (event) => {
      event.preventDefault();
      if (!canCreate || !selectedTariff || !invoiceForm.applicationId || !invoiceForm.dueDate) {
        return;
      }

      const application = workspace.applications.find(
        (item) => item.id === invoiceForm.applicationId,
      );
      if (!application) return;

      const invoice = {
        id: `INV-${new Date().getTime()}`,
        applicationId: application.id,
        childName: application.childName,
        type: selectedTariff.type,
        scope: selectedTariff.scope,
        // Snapshot the tariff so later price edits cannot change an issued obligation.
        amount: Number(selectedTariff.amount),
        dueDate: invoiceForm.dueDate,
        method: invoiceForm.method,
        status: 'Menunggu Pembayaran',
        transactionId: '',
        tariffId: selectedTariff.id,
      };

      updateWorkspace((current) => ({
        ...current,
        invoices: [invoice, ...current.invoices],
        paymentHistory: [
          ...(current.paymentHistory ?? []),
          {
            date: formatShortTimestamp(),
            label: `Tagihan ${invoice.id} diterbitkan untuk ${application.childName}`,
          },
        ],
      }));

      setShowInvoiceForm(false);
      setNotice({
        type: 'success',
        text: `Tagihan ${invoice.id} diterbitkan dengan nominal ${formatRupiah(invoice.amount)}.`,
      });
    };

    const verifyManualPayment = () => {
      if (
        !canVerify ||
        !selectedInvoice ||
        selectedInvoice.status !== 'Menunggu Verifikasi' ||
        !selectedInvoice.transactionId
      ) {
        return;
      }

      const nowText = formatShortTimestamp();
      updateWorkspace((current) => ({
        ...current,
        invoices: current.invoices.map((invoice) =>
          invoice.id === selectedInvoice.id
            ? { ...invoice, status: 'Lunas', verifiedAt: nowText }
            : invoice,
        ),
        reRegistrations: current.reRegistrations.map((item) =>
          item.applicationId === selectedInvoice.applicationId
            ? { ...item, paymentStatus: 'Lunas' }
            : item,
        ),
        paymentHistory: [
          ...(current.paymentHistory ?? []),
          {
            date: nowText,
            label: `Pembayaran ${selectedInvoice.id} diverifikasi manual · ${selectedInvoice.transactionId}`,
          },
        ],
      }));

      setNotice({
        type: 'success',
        text: `Pembayaran ${selectedInvoice.id} diverifikasi. Nilai tagihan tersimpan pada transaksi.`,
      });
    };

    const saveIssueNote = () => {
      if (!canVerify || !selectedInvoice || !issueNote.trim()) return;

      updateWorkspace((current) => ({
        ...current,
        invoices: current.invoices.map((invoice) =>
          invoice.id === selectedInvoice.id
            ? { ...invoice, issueNote: issueNote.trim(), issueStatus: 'Ditangani' }
            : invoice,
        ),
        paymentHistory: [
          ...(current.paymentHistory ?? []),
          {
            date: formatShortTimestamp(),
            label: `Catatan penanganan ${selectedInvoice.id}: ${issueNote.trim()}`,
          },
        ],
      }));

      setIssueNote('');
      setNotice({
        type: 'success',
        text: 'Catatan penanganan tersimpan. Status pembayaran tetap dikelola melalui verifikasi transaksi.',
      });
    };

    if (!canView) {
      return (
        <Alert variant="error" className="mx-auto max-w-7xl p-5">
          Akun ini tidak memiliki izin untuk melihat data pembayaran.
        </Alert>
      );
    }

    return (
      <div className="mx-auto max-w-7xl space-y-5 pb-10 text-ink-super-admin">
        <PageHeader
          variant="module"
          code="BO-04 · PEMBAYARAN"
          title="Pembayaran"
          description="Kelola ruang lingkup tarif, tagihan, verifikasi manual, dan transaksi bermasalah."
          actions={canCreate && (
            <Button variant="primary" size="lg" onClick={openInvoiceForm}>
              <FilePlus2 className="h-4 w-4" aria-hidden="true" />
              Terbitkan tagihan
            </Button>
          )}
        />

        <Alert variant="info" role="note" className="text-xs">
          Data contoh. Tagihan dan verifikasi tersimpan di workspace lokal; nominal setiap tagihan
          tidak berubah saat tarif diperbarui.
        </Alert>

        {notice && (
          <Alert
            variant={notice.type === 'error' ? 'error' : 'success'}
            role={notice.type === 'error' ? 'alert' : 'status'}
            message={notice.text}
          />
        )}

        <Tabs
          items={TABS}
          value={activeTab}
          onChange={setActiveTab}
          ariaLabel="Bagian pembayaran"
          variant="underline"
          idPrefix="payment-tab"
          panelIdPrefix="payment-panel"
        />

        {activeTab === 'invoices' && (
          <div id="payment-panel-invoices" role="tabpanel" aria-labelledby="payment-tab-invoices">
            <SectionCard
              title="Daftar tagihan"
              description={`${filteredInvoices.length} tagihan · status pembayaran adalah sumber data modul ini`}
            >
              <div className="grid gap-3 border-b border-border-super-admin p-4 sm:grid-cols-[minmax(16rem,1fr)_14rem]">
                <SearchInput
                  label="Cari tagihan"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Cari invoice, nama, transaksi..."
                  variant="admin"
                />

                <Select
                  label="Status"
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  variant="admin"
                  options={['Semua status', ...new Set(workspace.invoices.map((invoice) => invoice.status))]}
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-225 text-left text-sm">
                  <thead className="bg-surface-muted-super-admin text-xs text-muted-super-admin">
                    <tr>
                      <th className="px-4 py-3">Nomor invoice</th>
                      <th className="px-4 py-3">Nama anak</th>
                      <th className="px-4 py-3">Jenis biaya</th>
                      <th className="px-4 py-3">Cakupan</th>
                      <th className="px-4 py-3">Nominal</th>
                      <th className="px-4 py-3">Jatuh tempo</th>
                      <th className="px-4 py-3">Metode</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">
                        <span className="sr-only">Detail</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-super-admin">
                    {filteredInvoices.length ? (
                      filteredInvoices.map((invoice) => (
                        <tr key={invoice.id}>
                          <td className="whitespace-nowrap px-4 py-3 font-semibold">{invoice.id}</td>
                          <td className="px-4 py-3">{invoice.childName}</td>
                          <td className="px-4 py-3">{invoice.type}</td>
                          <td className="px-4 py-3">{invoice.scope}</td>
                          <td className="whitespace-nowrap px-4 py-3 font-medium">{formatRupiah(invoice.amount)}</td>
                          <td className="px-4 py-3">{invoice.dueDate}</td>
                          <td className="px-4 py-3">{invoice.method}</td>
                          <td className="px-4 py-3">
                            <Badge variant={invoice.status} size="md" shape="rounded">{invoice.status}</Badge>
                          </td>
                          <td className="px-4 py-3">
                            <Button variant="secondary" size="lg" onClick={() => openInvoiceDetail(invoice)} className="px-3 text-xs">
                              Detail
                            </Button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <EmptyTableRow colSpan={9} emptyText="Tidak ada tagihan untuk pencarian ini." />
                    )}
                  </tbody>
                </table>
              </div>
            </SectionCard>
          </div>
        )}

        {activeTab === 'tariffs' && (
          <div id="payment-panel-tariffs" role="tabpanel" aria-labelledby="payment-tab-tariffs" className="space-y-4">
            <SectionCard
              title="Pengaturan tarif"
              description="Tarif mencatat cakupan serta masa berlaku. Perubahan tarif tidak mengubah tagihan yang sudah diterbitkan."
              actions={canCreate && (
                <Button variant="secondary" size="lg" onClick={openNewTariff} className="px-3">
                  <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                  Tambah tarif
                </Button>
              )}
            >
              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] text-left text-sm">
                  <thead className="bg-surface-muted-super-admin text-xs text-muted-super-admin">
                    <tr>
                      <th className="px-4 py-3">Jenis biaya</th>
                      <th className="px-4 py-3">Cakupan tarif</th>
                      <th className="px-4 py-3">Nominal</th>
                      <th className="px-4 py-3">Mata uang</th>
                      <th className="px-4 py-3">Berlaku</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3">
                        <span className="sr-only">Edit</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-super-admin">
                    {workspace.tariffs.length ? (
                      workspace.tariffs.map((tariff) => (
                        <tr key={tariff.id}>
                          <td className="px-4 py-3 font-semibold">{tariff.type}</td>
                          <td className="px-4 py-3">{tariff.scope}</td>
                          <td className="px-4 py-3">{formatRupiah(tariff.amount)}</td>
                          <td className="px-4 py-3">{tariff.currency}</td>
                          <td className="px-4 py-3">{tariff.validFrom} – {tariff.validUntil}</td>
                          <td className="px-4 py-3">
                            <Badge variant={tariff.status} size="md" shape="rounded">{tariff.status}</Badge>
                          </td>
                          <td className="px-4 py-3">
                            {canCreate && (
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => openEditTariff(tariff)}
                                aria-label={`Edit tarif ${tariff.type}`}
                              >
                                <Pencil className="h-4 w-4" aria-hidden="true" />
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <EmptyTableRow colSpan={7} emptyText="Belum ada komponen tarif yang terdaftar." />
                    )}
                  </tbody>
                </table>
              </div>
            </SectionCard>

            {showTariffForm && (
              <SectionCard title={editingTariffId ? 'Edit tarif' : 'Tambah tarif'}>
                <form onSubmit={saveTariff} className="grid gap-4 p-4 sm:grid-cols-2">
                  <Input
                    label="Jenis biaya"
                    variant="admin"
                    size="lg"
                    value={tariffForm.type}
                    onChange={(event) => setTariffForm((current) => ({ ...current, type: event.target.value }))}
                    required
                  />
                  <Input
                    label="Cakupan tarif"
                    variant="admin"
                    size="lg"
                    value={tariffForm.scope}
                    onChange={(event) => setTariffForm((current) => ({ ...current, scope: event.target.value }))}
                    required
                  />
                  <Input
                    label="Nominal"
                    type="number"
                    min="1"
                    variant="admin"
                    size="lg"
                    value={tariffForm.amount}
                    onChange={(event) => setTariffForm((current) => ({
                      ...current,
                      amount: event.target.value === '' ? '' : Number(event.target.value),
                    }))}
                    required
                  />
                  <Select
                    label="Mata uang"
                    variant="admin"
                    value={tariffForm.currency}
                    onChange={(event) => setTariffForm((current) => ({ ...current, currency: event.target.value }))}
                    options={[{ value: 'IDR', label: 'IDR · Rupiah' }]}
                  />
                  <Input
                    label="Berlaku mulai"
                    type="date"
                    variant="admin"
                    size="lg"
                    value={tariffForm.validFrom}
                    onChange={(event) => setTariffForm((current) => ({ ...current, validFrom: event.target.value }))}
                    required
                  />
                  <Input
                    label="Berlaku sampai"
                    type="date"
                    variant="admin"
                    size="lg"
                    value={tariffForm.validUntil}
                    onChange={(event) => setTariffForm((current) => ({ ...current, validUntil: event.target.value }))}
                    required
                  />
                  <Select
                    label="Status tarif"
                    variant="admin"
                    value={tariffForm.status}
                    onChange={(event) => setTariffForm((current) => ({ ...current, status: event.target.value }))}
                    options={['Aktif', 'Terjadwal', 'Nonaktif']}
                  />

                  <div className="flex flex-wrap items-end gap-2">
                    <Button type="submit" variant="primary" size="lg" disabled={!canCreate}>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Simpan tarif
                    </Button>
                    <Button variant="secondary" size="lg" onClick={() => setShowTariffForm(false)}>
                      Batal
                    </Button>
                  </div>
                </form>
              </SectionCard>
            )}
          </div>
        )}

        {activeTab === 'transactions' && (
          <div id="payment-panel-transactions" role="tabpanel" aria-labelledby="payment-tab-transactions">
            <SectionCard
              title="Riwayat transaksi"
              description="Bukti transfer tidak otomatis mengubah status tagihan. Verifikasi dilakukan petugas berwenang."
            >
              <div className="overflow-x-auto">
                <table className="w-full min-w-175 text-left text-sm">
                  <thead className="bg-surface-muted-super-admin text-xs text-muted-super-admin">
                    <tr>
                      <th className="px-4 py-3">Nomor transaksi</th>
                      <th className="px-4 py-3">Invoice</th>
                      <th className="px-4 py-3">Nama anak</th>
                      <th className="px-4 py-3">Nominal invoice</th>
                      <th className="px-4 py-3">Metode</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-super-admin">
                    {recordedTransactions.length ? (
                      recordedTransactions.map((invoice) => (
                        <tr key={invoice.id}>
                          <td className="px-4 py-3 font-semibold">{invoice.transactionId}</td>
                          <td className="px-4 py-3">{invoice.id}</td>
                          <td className="px-4 py-3">{invoice.childName}</td>
                          <td className="px-4 py-3">{formatRupiah(invoice.amount)}</td>
                          <td className="px-4 py-3">{invoice.method}</td>
                          <td className="px-4 py-3">
                            <Badge variant={invoice.status} size="md" shape="rounded">{invoice.status}</Badge>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <EmptyTableRow colSpan={6} emptyText="Belum ada transaksi pembayaran yang tercatat." />
                    )}
                  </tbody>
                </table>
              </div>

              {(workspace.paymentHistory ?? []).length > 0 && (
                <ol className="divide-y divide-border-super-admin border-t border-border-super-admin">
                  {workspace.paymentHistory
                    .slice()
                    .reverse()
                    .map((item, index) => (
                      <li
                        key={`${item.date}-${index}`}
                        className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <span className="text-sm">{item.label}</span>
                        <time className="text-xs text-muted-super-admin">{item.date}</time>
                      </li>
                    ))}
                </ol>
              )}
            </SectionCard>
          </div>
        )}

        {activeTab === 'issues' && (
          <div id="payment-panel-issues" role="tabpanel" aria-labelledby="payment-tab-issues">
            <SectionCard
              title="Pemantauan transaksi bermasalah"
              description="Catat tindak lanjut tanpa menghapus atau mengubah transaksi sumber."
            >
              <div className="overflow-x-auto">
                <table className="w-full min-w-175 text-left text-sm">
                  <thead className="bg-surface-muted-super-admin text-xs text-muted-super-admin">
                    <tr>
                      <th className="px-4 py-3">Invoice / transaksi</th>
                      <th className="px-4 py-3">Nama anak</th>
                      <th className="px-4 py-3">Nominal</th>
                      <th className="px-4 py-3">Status pembayaran</th>
                      <th className="px-4 py-3">Tindak lanjut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-super-admin">
                    {issueInvoices.length ? (
                      issueInvoices.map((invoice) => (
                        <tr key={invoice.id}>
                          <td className="px-4 py-3">
                            <p className="font-semibold">{invoice.id}</p>
                            <p className="mt-1 text-xs text-muted-super-admin">
                              {invoice.transactionId || 'Belum ada ID transaksi'}
                            </p>
                          </td>
                          <td className="px-4 py-3">{invoice.childName}</td>
                          <td className="px-4 py-3">{formatRupiah(invoice.amount)}</td>
                          <td className="px-4 py-3">
                            <Badge variant={invoice.status} size="md" shape="rounded">{invoice.status}</Badge>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              {invoice.issueNote ? (
                                <span className="max-w-xs text-xs text-muted-super-admin">{invoice.issueNote}</span>
                              ) : (
                                <span className="text-xs text-muted-super-admin">Belum ada catatan</span>
                              )}
                              <Button variant="secondary" size="lg" onClick={() => openInvoiceDetail(invoice)} className="px-3 text-xs">
                                <CircleAlert className="h-4 w-4" aria-hidden="true" />
                                Tangani
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <EmptyTableRow colSpan={5} emptyText="Tidak ada transaksi bermasalah saat ini." />
                    )}
                  </tbody>
                </table>
              </div>
            </SectionCard>
          </div>
        )}

        <Modal
          isOpen={showInvoiceForm}
          onClose={() => setShowInvoiceForm(false)}
          title="Terbitkan tagihan"
          description="Nominal akan disalin dari tarif aktif dan disimpan pada invoice ini."
          size="lg"
          closeLabel="Tutup form tagihan"
        >
          <form onSubmit={createInvoice} className="space-y-4 pb-3">
            <Select
              label="Pendaftar"
              variant="admin"
              value={invoiceForm.applicationId}
              onChange={(event) => setInvoiceForm((current) => ({ ...current, applicationId: event.target.value }))}
              options={workspace.applications.map((application) => ({
                value: application.id,
                label: `${application.id} · ${application.childName}`,
              }))}
            />

            <Select
              label="Tarif"
              variant="admin"
              value={invoiceForm.tariffId}
              onChange={(event) => setInvoiceForm((current) => ({ ...current, tariffId: event.target.value }))}
              options={activeTariffs.map((tariff) => ({
                value: tariff.id,
                label: `${tariff.type} · ${formatRupiah(tariff.amount)} / ${tariff.scope}`,
              }))}
            />

            <p className="rounded-lg bg-surface-muted-super-admin p-3 text-sm">
              Nominal snapshot: <strong>{formatRupiah(selectedTariff?.amount)}</strong>
            </p>

            <Input
              label="Jatuh tempo"
              type="date"
              variant="admin"
              size="lg"
              value={invoiceForm.dueDate}
              onChange={(event) => setInvoiceForm((current) => ({ ...current, dueDate: event.target.value }))}
              required
            />

            <Select
              label="Metode pembayaran"
              variant="admin"
              value={invoiceForm.method}
              onChange={(event) => setInvoiceForm((current) => ({ ...current, method: event.target.value }))}
              options={['Transfer bank', 'Virtual Account', 'Tunai']}
            />

            <div className="flex flex-wrap justify-end gap-2 border-t border-border-super-admin pt-4">
              <Button variant="secondary" size="lg" onClick={() => setShowInvoiceForm(false)}>
                Batal
              </Button>
              <Button type="submit" variant="primary" size="lg" disabled={!canCreate || !selectedTariff}>
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                Terbitkan
              </Button>
            </div>
          </form>
        </Modal>

        <Drawer
          isOpen={Boolean(selectedInvoice)}
          onClose={() => setSelectedInvoiceId('')}
          eyebrow="DETAIL TAGIHAN"
          title={selectedInvoice?.id}
          size="md"
          closeLabel="Tutup detail invoice"
          footer={selectedInvoice && (
            <Button
              variant="primary"
              size="lg"
              onClick={verifyManualPayment}
              disabled={
                !canVerify ||
                selectedInvoice.status !== 'Menunggu Verifikasi' ||
                !selectedInvoice.transactionId
              }
              title={!selectedInvoice.transactionId ? 'Transaksi belum memiliki bukti untuk diverifikasi.' : undefined}
              className="w-full"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              Verifikasi pembayaran manual
            </Button>
          )}
        >
          {selectedInvoice && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Status</span>
                <Badge variant={selectedInvoice.status} size="md" shape="rounded">{selectedInvoice.status}</Badge>
              </div>

              <DetailGrid
                variant="bordered"
                columns={2}
                items={[
                  { label: 'Nama anak', value: selectedInvoice.childName },
                  { label: 'Nomor pengajuan', value: selectedInvoice.applicationId },
                  { label: 'Jenis biaya', value: selectedInvoice.type },
                  { label: 'Cakupan tarif', value: selectedInvoice.scope },
                  { label: 'Nominal invoice', value: formatRupiah(selectedInvoice.amount) },
                  { label: 'Jatuh tempo', value: selectedInvoice.dueDate },
                  { label: 'Metode', value: selectedInvoice.method },
                  { label: 'Nomor transaksi', value: selectedInvoice.transactionId || 'Belum tercatat' },
                ]}
              />

              {selectedInvoice.status === 'Bermasalah' && (
                <div className="space-y-2">
                  <Textarea
                    id="payment-issue-note"
                    label="Catatan penanganan"
                    value={issueNote}
                    onChange={(event) => setIssueNote(event.target.value)}
                    rows={4}
                    variant="admin"
                    placeholder="Catat tindak lanjut yang dilakukan"
                  />
                  <Button
                    variant="secondary"
                    size="lg"
                    onClick={saveIssueNote}
                    disabled={!canVerify || !issueNote.trim()}
                  >
                    Simpan catatan
                  </Button>
                </div>
              )}

              {selectedInvoice.verifiedAt && (
                <Alert variant="success" role="status">
                  Diverifikasi manual: {selectedInvoice.verifiedAt}
                </Alert>
              )}
            </>
          )}
        </Drawer>
      </div>
    );
  }
