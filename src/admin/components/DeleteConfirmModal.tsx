import React, { useEffect, useRef } from 'react';
import { AlertTriangle, X } from 'lucide-react';

export interface DeleteConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  entityType: string;
  entityName: string;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  entityType,
  entityName,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      dialog.showModal();
      // Reset scroll position and focus cancel button
      dialog.scrollTop = 0;
      cancelBtnRef.current?.focus();
    } else {
      dialog.close();
    }
  }, [isOpen]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDialogElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-label="Confirm deletion dialog"
      onClick={handleBackdropClick}
      onKeyDown={handleKeyDown}
      className="glass-card bg-[var(--bg-primary)] p-0 w-full max-w-md mx-auto rounded-2xl shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm transition-colors text-[var(--text-primary)]"
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-red-500/10 shrink-0">
            <AlertTriangle className="w-5 h-5 text-red-500" />
          </div>
          <button
            onClick={onClose}
            className="p-2 -mr-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] rounded-lg transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <h3 className="text-lg font-semibold mb-2 text-[var(--text-primary)]">
          Delete {entityType}
        </h3>
        
        <p className="text-sm text-[var(--text-secondary)] mb-6">
          Are you sure you want to delete <span className="font-semibold text-[var(--text-primary)]">"{entityName}"</span>? This action cannot be undone.
        </p>

        <div className="flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
          <button
            ref={cancelBtnRef}
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-[var(--text-primary)] bg-[var(--bg-card)] border border-[var(--bg-glass-border)] hover:bg-[var(--bg-card-hover)] rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--bg-glass-border)] focus:ring-offset-2 focus:ring-offset-[var(--bg-primary)]"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-xl transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-[var(--bg-primary)] shadow-sm shadow-red-500/20"
          >
            Delete {entityType}
          </button>
        </div>
      </div>
    </dialog>
  );
};
