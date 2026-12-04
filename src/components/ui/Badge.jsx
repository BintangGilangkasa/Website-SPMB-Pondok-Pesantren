import React from 'react';

const TONE_CLASSES = {
  success: 'bg-success-surface text-success-foreground border-success-border',
  warning: 'bg-warning-surface text-warning-foreground border-warning-border',
  error: 'bg-error-surface text-error-foreground border-error-border',
  info: 'bg-info-surface text-info-foreground border-info-border',
  neutral: 'bg-surface-muted-super-admin text-muted-super-admin border-border-super-admin',
};

const VARIANT_ALIASES = {
  // Semantic tones
  success: TONE_CLASSES.success,
  warning: TONE_CLASSES.warning,
  error: TONE_CLASSES.error,
  danger: TONE_CLASSES.error,
  info: TONE_CLASSES.info,
  neutral: TONE_CLASSES.neutral,
  default: TONE_CLASSES.neutral,

  // Success statuses
  AKTIF: TONE_CLASSES.success,
  Aktif: TONE_CLASSES.success,
  Normal: TONE_CLASSES.success,
  Dibaca: TONE_CLASSES.success,
  Terverifikasi: TONE_CLASSES.success,
  Lengkap: TONE_CLASSES.success,
  Lunas: TONE_CLASSES.success,
  Diterima: TONE_CLASSES.success,
  Selesai: TONE_CLASSES.success,
  VERIFIED: TONE_CLASSES.success,
  PAID: TONE_CLASSES.success,
  'Sesi aktif': TONE_CLASSES.success,

  // Warning statuses
  BELUM_AKTIF: TONE_CLASSES.warning,
  Perhatian: TONE_CLASSES.warning,
  'Menunggu Verifikasi': TONE_CLASSES.warning,
  'Menunggu pemeriksaan': TONE_CLASSES.warning,
  'Menunggu Pembayaran': TONE_CLASSES.warning,
  'Menunggu Dokumen': TONE_CLASSES.warning,
  'Belum dibaca': TONE_CLASSES.warning,
  Wajib: TONE_CLASSES.warning,
  NEEDS_CORRECTION: TONE_CLASSES.warning,
  UNPAID: TONE_CLASSES.warning,
  PENDING: TONE_CLASSES.warning,

  // Info statuses
  'Dalam Verifikasi': TONE_CLASSES.info,
  'Menunggu Keputusan': TONE_CLASSES.info,
  'Siap dikirim': TONE_CLASSES.info,
  Terjadwal: TONE_CLASSES.info,
  Diumumkan: TONE_CLASSES.info,
  Ditangani: TONE_CLASSES.info,
  'BELUM DIUMUMKAN': TONE_CLASSES.info,
  'Data simulasi': TONE_CLASSES.info,
  Draft: TONE_CLASSES.info,

  // Error statuses
  'Perlu Koreksi': TONE_CLASSES.error,
  Bermasalah: TONE_CLASSES.error,
  'Tidak Diterima': TONE_CLASSES.error,
  'Ditolak Administrasi': TONE_CLASSES.error,
  NONAKTIF: TONE_CLASSES.error,

  // Neutral statuses
  TERTANGGUHKAN: 'bg-surface-accent-super-admin text-muted-super-admin border-border-super-admin',
  'Belum diunggah': TONE_CLASSES.neutral,
  Opsional: TONE_CLASSES.neutral,
  Nonaktif: TONE_CLASSES.neutral,
  'Belum Dimulai': TONE_CLASSES.neutral,
  'BELUM ADA TAGIHAN': TONE_CLASSES.neutral,
  'BELUM TERSEDIA': TONE_CLASSES.neutral,
  'Semua status': TONE_CLASSES.neutral,
};

const SIZE_CLASSES = {
  sm: 'px-2.5 py-0.5 text-[10px] font-bold',
  md: 'min-h-7 px-2.5 py-1 text-xs font-semibold',
};

const SHAPE_CLASSES = {
  pill: 'rounded-full',
  rounded: 'rounded-md',
};

export default function Badge({
  children,
  variant = 'default',
  size = 'sm',
  shape = 'pill',
  className = '',
}) {
  const activeStyle = VARIANT_ALIASES[variant] || VARIANT_ALIASES.default;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.sm;
  const shapeClass = SHAPE_CLASSES[shape] || SHAPE_CLASSES.pill;

  return (
    <span className={`inline-flex items-center border ${shapeClass} ${sizeClass} ${activeStyle} ${className}`.trim()}>
      {children}
    </span>
  );
}
