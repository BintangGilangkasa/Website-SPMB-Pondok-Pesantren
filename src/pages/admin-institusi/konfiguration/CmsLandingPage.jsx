import React, { useMemo, useState } from 'react';
import { ExternalLink, ImagePlus, LoaderCircle, Plus, Save, Send, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Alert, Button, Checkbox, Input, PageHeader, Switch, Textarea } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { landingPageData } from '../../../data/landingPageData';
import { COLLECTION_LABELS, EMPTY_TEMPLATES, FIELD_CONFIG, SECTION_LIST } from '../../../data/landingPageEditorSchema';
import {
  getLandingPageTenantId,
  landingPageStorageKeys,
  readLocalPublicationStatus,
  writeLocalPublicationStatus,
} from '../../../utils/landingPageStorage';

const cloneData = (data) => JSON.parse(JSON.stringify(data));

function readLocalDraft(key) {
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? normalizeDraft(JSON.parse(stored)) : cloneData(landingPageData);
  } catch {
    return cloneData(landingPageData);
  }
}

function setAtPath(object, path, value) {
  const [head, ...tail] = path;
  if (tail.length === 0) {
    if (Array.isArray(object)) {
      const next = [...object];
      next[head] = value;
      return next;
    }
    return { ...object, [head]: value };
  }
  const next = Array.isArray(object) ? [...object] : { ...object };
  next[head] = setAtPath(object?.[head] ?? {}, tail, value);
  return next;
}

function normalizeDraft(response) {
  const content = response?.content ?? response?.landingPage ?? response ?? {};
  return {
    ...cloneData(landingPageData),
    ...content,
    features: { ...landingPageData.features, ...(content.features ?? {}) },
    institution: { ...landingPageData.institution, ...(content.institution ?? {}) },
    hero: { ...landingPageData.hero, ...(content.hero ?? {}) },
    about: { ...landingPageData.about, ...(content.about ?? {}) },
    requirements: {
      ...landingPageData.requirements,
      ...(content.requirements ?? {}),
      documents: content.requirements?.documents ?? landingPageData.requirements.documents,
      fees: content.requirements?.fees ?? landingPageData.requirements.fees,
    },
    educationList: content.educationList ?? landingPageData.educationList,
    offerings: content.offerings ?? landingPageData.offerings,
    timelines: content.timelines ?? landingPageData.timelines,
    steps: content.steps ?? landingPageData.steps,
    environments: content.environments ?? landingPageData.environments,
    faqs: content.faqs ?? landingPageData.faqs,
  };
}

function Field({ field, value, onChange, imageUrl, id }) {
  if (field.type === 'toggle') {
    return <Switch id={id} label={field.label} checked={Boolean(value)} onChange={onChange} />;
  }

  if (field.type === 'checkbox') {
    return (
      <Checkbox
        id={id}
        label={field.label}
        checked={Boolean(value)}
        onChange={onChange}
        className="items-center font-medium"
        inputClassName="h-5 w-5"
      />
    );
  }

  const required = field.required || (field.requiredWhenImage && Boolean(imageUrl));
  const fieldValue = field.type === 'number-list' ? (value ?? []).join(', ') : (value ?? '');
  const handleChange = (event) => {
    const nextValue = field.type === 'number'
      ? (event.target.value === '' ? '' : Number(event.target.value))
      : field.type === 'number-list'
        ? event.target.value.split(',').map((item) => item.trim()).filter(Boolean).map(Number).filter(Number.isFinite)
        : event.target.value;
    onChange(nextValue);
  };

  if (field.type === 'textarea') {
    return (
      <Textarea
        id={id}
        label={field.label}
        value={fieldValue}
        onChange={handleChange}
        required={required}
        rows={4}
        variant="admin"
        className="resize-y"
      />
    );
  }

  return (
    <Input
      id={id}
      label={field.label}
      type={field.type || 'text'}
      min={field.min}
      value={fieldValue}
      onChange={handleChange}
      required={required}
      variant="admin"
      size="lg"
    />
  );
}

export default function CmsLandingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const tenant = getLandingPageTenantId(user?.tenant || user?.tenantId);
  const storageKeys = landingPageStorageKeys(tenant);
  const storageKey = storageKeys.draft;
  const [draft, setDraft] = useState(() => readLocalDraft(storageKey));
  const [activeSection, setActiveSection] = useState('institution');
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isSitePublished, setIsSitePublished] = useState(() => readLocalPublicationStatus(tenant).isPublished);
  const [hasPublishedVersion, setHasPublishedVersion] = useState(() => readLocalPublicationStatus(tenant).hasPublishedVersion);
  const [isPublicationUpdating, setIsPublicationUpdating] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [notice, setNotice] = useState(null);

  const currentSection = SECTION_LIST.find((section) => section.id === activeSection) ?? SECTION_LIST[0];
  const canPublish = !isSaving && !isPublishing;
  const isValid = Boolean(draft.institution?.name?.trim() && draft.hero?.title?.trim() && draft.hero?.subtitle?.trim() && draft.about?.title?.trim() && draft.about?.description?.trim())
    && (!draft.about?.imageUrl || Boolean(draft.about?.imageAlt?.trim()));

  const updatePath = (path, value) => {
    setDraft((current) => setAtPath(current, path, value));
    setIsDirty(true);
    setNotice(null);
  };

  const handleSave = () => {
    setIsSaving(true);
    setNotice(null);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(draft));
      setIsDirty(false);
      setNotice({ type: 'success', text: 'Draft landing page tersimpan di browser ini.' });
    } catch {
      setNotice({ type: 'error', text: 'Draft lokal tidak dapat disimpan. Periksa ruang penyimpanan browser.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = () => {
    if (!canPublish || !isValid) return;
    setIsPublishing(true);
    setNotice(null);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(draft));
      window.localStorage.setItem(storageKeys.published, JSON.stringify(draft));
      writeLocalPublicationStatus({ isPublished: true, hasPublishedVersion: true }, tenant);
      setIsSitePublished(true);
      setHasPublishedVersion(true);
      setIsDirty(false);
      setNotice({ type: 'success', text: 'Versi lokal diterbitkan di browser ini.' });
    } catch {
      setNotice({ type: 'error', text: 'Landing page belum diterbitkan. Periksa ruang penyimpanan browser.' });
    } finally {
      setIsPublishing(false);
    }
  };

  const handleToggleWebsite = () => {
    const nextIsPublished = !isSitePublished;
    if (nextIsPublished && !hasPublishedVersion) {
      setNotice({ type: 'error', text: 'Terbitkan draft terlebih dahulu sebelum mengaktifkan website.' });
      return;
    }

    setIsPublicationUpdating(true);
    setNotice(null);
    try {
      const status = { isPublished: nextIsPublished, hasPublishedVersion };
      writeLocalPublicationStatus(status, tenant);
      setIsSitePublished(status.isPublished);
      setHasPublishedVersion(status.hasPublishedVersion);
      setNotice({
        type: 'success',
        text: nextIsPublished ? 'Website aktif pada browser ini.' : 'Website dinonaktifkan pada browser ini. Draft dan versi terbit tetap tersimpan.',
      });
    } catch {
      setNotice({ type: 'error', text: 'Status website belum berubah. Periksa ruang penyimpanan browser.' });
    } finally {
      setIsPublicationUpdating(false);
    }
  };

  const previewDraft = useMemo(() => cloneData(draft), [draft]);
  const renderFields = (path, fields, value) => (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields.map((field) => (
        <div key={field.key} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
          <Field
            field={field}
            id={`landing-${[...path, field.key].join('-')}`}
            value={value?.[field.key]}
            imageUrl={value?.imageUrl}
            onChange={(nextValue) => updatePath([...path, field.key], nextValue)}
          />
        </div>
      ))}
    </div>
  );

  const renderCollection = (path, items, fields, template, label) => (
    <div className="space-y-4">
      {(items ?? []).map((item, index) => (
        <article key={item.id || `${path.join('-')}-${index}`} className="rounded-xl border border-border-super-admin bg-surface-super-admin p-4 sm:p-5">
          <div className="mb-4 flex items-start justify-between gap-3 border-b border-border-super-admin pb-3">
            <div>
              <h3 className="text-sm font-bold text-ink-super-admin">{label} {index + 1}</h3>
              <p className="mt-0.5 text-xs text-muted-super-admin">Perubahan berlaku setelah draft disimpan dan diterbitkan.</p>
            </div>
            <Button
              variant="outline-danger"
              size="icon"
              onClick={() => updatePath(path, items.filter((_, itemIndex) => itemIndex !== index))}
              aria-label={`Hapus ${label.toLowerCase()} ${index + 1}`}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
          {renderFields([...path, index], fields, item)}
        </article>
      ))}
      <Button
        variant="secondary"
        size="lg"
        onClick={() => updatePath(path, [...(items ?? []), { ...template, id: `${path.join('-')}-${Date.now()}` }])}
      >
        <Plus className="h-4 w-4" aria-hidden="true" /> Tambah {label.toLowerCase()}
      </Button>
    </div>
  );

  const renderEditor = () => {
    if (activeSection === 'features') {
      return renderFields(['features'], FIELD_CONFIG.features, draft.features);
    }
    if (activeSection === 'institution' || activeSection === 'hero' || activeSection === 'about') {
      const sectionValue = draft[activeSection] ?? {};
      return (
        <div className="space-y-5">
          {renderFields([activeSection], FIELD_CONFIG[activeSection], sectionValue)}
          {activeSection === 'about' && (
            <div className="rounded-xl border border-border-super-admin bg-surface-muted-super-admin p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="flex h-28 w-full items-center justify-center overflow-hidden rounded-lg border border-border-super-admin bg-white sm:w-40">
                  {sectionValue.imageUrl ? <img src={sectionValue.imageUrl} alt={sectionValue.imageAlt || 'Pratinjau foto pesantren'} className="h-full w-full object-cover" /> : <div className="px-3 text-center text-xs text-muted-super-admin">Belum ada foto</div>}
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-ink-super-admin">Foto profil</p>
                  <p className="max-w-lg text-xs leading-relaxed text-muted-super-admin">URL gambar dapat dipakai untuk pratinjau. Unggah foto belum tersedia dalam mode tampilan.</p>
                  <div className="flex flex-wrap gap-2">
                    <Button variant="primary" size="lg" disabled className="px-3">
                      <ImagePlus className="h-4 w-4" aria-hidden="true" />
                      Unggah foto
                    </Button>
                    {sectionValue.imageUrl && (
                      <Button variant="outline-danger" size="lg" onClick={() => updatePath(['about', 'imageUrl'], '')} className="px-3">
                        <Trash2 className="h-4 w-4" aria-hidden="true" /> Hapus foto
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }
    if (activeSection === 'requirements') {
      return (
        <div className="space-y-7">
          <section aria-labelledby="documents-title">
            <div className="mb-3"><h3 id="documents-title" className="text-base font-bold text-ink-super-admin">Dokumen persyaratan</h3><p className="mt-1 text-sm text-muted-super-admin">Tentukan dokumen yang perlu disiapkan pendaftar.</p></div>
            {renderCollection(['requirements', 'documents'], draft.requirements?.documents, FIELD_CONFIG.documents, EMPTY_TEMPLATES.documents, 'Dokumen')}
          </section>
          <section aria-labelledby="fees-title">
            <div className="mb-3"><h3 id="fees-title" className="text-base font-bold text-ink-super-admin">Biaya yang ditampilkan</h3><p className="mt-1 text-sm text-muted-super-admin">Konten ini bersifat informasi publik. Pengaturan tarif tagihan ada di modul Pembayaran.</p></div>
            {renderCollection(['requirements', 'fees'], draft.requirements?.fees, FIELD_CONFIG.fees, EMPTY_TEMPLATES.fees, 'Biaya')}
          </section>
        </div>
      );
    }
    const fields = FIELD_CONFIG[activeSection];
    return renderCollection([activeSection], draft[activeSection], fields, EMPTY_TEMPLATES[activeSection], COLLECTION_LABELS[activeSection]);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 pb-24">
      <PageHeader
        variant="module"
        code="Konten publik · BO-CMS"
        title="Landing page pesantren"
        description="Atur informasi penerimaan yang dilihat wali santri. Perubahan tersimpan sebagai draft sampai diterbitkan."
        actions={(
          <Button variant="secondary" size="lg" onClick={() => navigate('/landing-page', { state: { previewDraft } })}>
            Pratinjau draft <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      />

      <section aria-label="Status website publik" className="flex flex-col gap-4 rounded-xl border border-border-super-admin bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="text-sm font-bold text-ink-super-admin">
            {isSitePublished ? 'Website aktif untuk pengunjung' : 'Website nonaktif untuk pengunjung'}
          </p>
          <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-super-admin">
            {isSitePublished
              ? 'Pengunjung dapat membuka versi yang sudah diterbitkan. Draft terbaru baru terlihat setelah diterbitkan.'
              : 'Pengunjung melihat halaman informasi bahwa website sedang tidak aktif. Draft dan versi terbit tetap tersimpan.'}
          </p>
          <p className="mt-2 text-xs font-medium text-warning-foreground">Mode lokal: perubahan status dan publikasi hanya tersimpan di browser ini.</p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <Button as="a" href="/landing-page" target="_blank" rel="noreferrer" variant="secondary" size="lg" className="px-3">
            Lihat website publik <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            variant={isSitePublished ? 'danger' : 'success'}
            size="lg"
            onClick={handleToggleWebsite}
            aria-pressed={isSitePublished}
            disabled={isPublicationUpdating || isPublishing || (!isSitePublished && !hasPublishedVersion)}
            className="px-3"
          >
            {isPublicationUpdating ? <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : null}
            {isPublicationUpdating ? 'Mengubah status...' : isSitePublished ? 'Matikan website' : 'Aktifkan website'}
          </Button>
        </div>
      </section>

      <Alert variant="warning" role="status">
        Mode tampilan lokal aktif. Draft dan publikasi disimpan di browser ini untuk pratinjau.
      </Alert>
      {notice && (
        <Alert
          variant={notice.type === 'error' ? 'error' : notice.type === 'success' ? 'success' : 'info'}
          role={notice.type === 'error' ? 'alert' : 'status'}
          message={notice.text}
        />
      )}

      <div className="grid gap-5 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <nav aria-label="Bagian landing page" className="h-fit rounded-xl border border-border-super-admin bg-white p-2 lg:sticky lg:top-20">
          <p className="px-3 pb-2 pt-2 text-xs font-semibold text-muted-super-admin">BAGIAN LANDING PAGE</p>
          <div className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1">
            {SECTION_LIST.map((section, index) => (
              <button key={section.id} type="button" onClick={() => setActiveSection(section.id)} aria-current={activeSection === section.id ? 'page' : undefined} className={`flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-admin-institusi ${activeSection === section.id ? 'bg-info-surface text-info-foreground' : 'text-muted-super-admin hover:bg-surface-muted-super-admin hover:text-ink-super-admin'}`}>
                <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/30 text-[10px]">{String(index + 1).padStart(2, '0')}</span>
                <span>{section.title}</span>
              </button>
            ))}
          </div>
        </nav>

        <section className="min-w-0 rounded-xl border border-border-super-admin bg-white p-4 sm:p-6" aria-labelledby="editor-section-title">
          <div className="mb-5 border-b border-border-super-admin pb-4">
            <h2 id="editor-section-title" className="font-serif text-lg font-bold text-ink-super-admin sm:text-xl">{currentSection.title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-super-admin">{currentSection.description}</p>
          </div>
          {renderEditor()}
        </section>
      </div>

      <footer className="fixed inset-x-0 bottom-0 z-20 border-t border-border-super-admin bg-white/95 px-4 py-3 shadow-lg backdrop-blur-sm sm:px-6 lg:left-72">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-super-admin" aria-live="polite">{isDirty ? 'Ada perubahan yang belum disimpan.' : 'Draft lokal di browser ini.'}{!isValid ? ' Lengkapi nama pesantren, judul, dan deskripsi wajib sebelum publikasi.' : ''}</p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button variant="secondary" size="lg" onClick={handleSave} disabled={isSaving || isPublishing}>
              {isSaving ? <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
              {isSaving ? 'Menyimpan...' : 'Simpan draft lokal'}
            </Button>
            <Button variant="primary" size="lg" onClick={handlePublish} disabled={!canPublish || !isValid}>
              {isPublishing ? <LoaderCircle className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
              {isPublishing ? 'Menerbitkan...' : 'Terbitkan landing page'}
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}
