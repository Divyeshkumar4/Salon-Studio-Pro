import React from 'react';
import { ConfirmDialog } from '../kit';

export default function ConfirmDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Delete item?',
  itemName,
  message = 'This item will be permanently removed.',
  confirmText = 'Delete',
}) {
  const fullDesc = itemName
    ? `${message} Item: "${itemName}".`
    : message;

  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={() => {
        onConfirm?.();
        onClose?.();
      }}
      title={title}
      description={fullDesc}
      confirmLabel={confirmText}
      cancelLabel="Cancel"
      tone="danger"
    />
  );
}
