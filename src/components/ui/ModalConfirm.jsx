import React from 'react';
import Button from './Button';
import Modal from './Modal';

export default function ModalConfirm({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  message,
  confirmText = 'Konfirmasi',
  cancelText = 'Batal',
  variant = 'primary',
  isLoading = false,
  children,
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={isLoading ? undefined : onClose}
      title={title}
      description={description ?? message}
      size="md"
      showCloseButton={false}
      footer={(
        <>
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            {cancelText}
          </Button>
          <Button variant={variant} onClick={onConfirm} isLoading={isLoading}>
            {confirmText}
          </Button>
        </>
      )}
    >
      {children}
    </Modal>
  );
}
