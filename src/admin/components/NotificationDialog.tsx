import type { RefObject, Dispatch, SetStateAction, FormEvent } from 'react';
import { AlertCircle, X, ChevronDown, Clock } from 'lucide-react';
import type { NotificationItem, NotificationType } from '../../types/schedule';
import { getRelativeTimeString } from '../../data/mockSchedule';

interface NotificationDialogProps {
  dialogRef: RefObject<HTMLDialogElement | null>;
  editingId: string | null;
  formData: Omit<NotificationItem, 'id'>;
  setFormData: Dispatch<SetStateAction<Omit<NotificationItem, 'id'>>>;
  isSubmitting: boolean;
  formError: string | null;
  onSubmit: (e: FormEvent) => void;
  onClose: () => void;
}

export function NotificationDialog({
  dialogRef,
  editingId,
  formData,
  setFormData,
  isSubmitting,
  formError,
  onSubmit,
  onClose
}: NotificationDialogProps) {
  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="notif-modal-title"
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
      className="bg-transparent p-0 m-auto rounded-2xl w-full max-w-lg backdrop:bg-black/60 backdrop:backdrop-blur-sm open:flex"
    >
      <div className="glass-card w-full flex flex-col relative">
        <div className="flex items-center justify-between p-6 border-b border-[var(--bg-glass-border)]">
          <h2 id="notif-modal-title" className="text-xl font-bold text-[var(--text-primary)]">
            {editingId ? 'Edit Notification' : 'Create Notification'}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close modal" className="p-1 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={onSubmit} className="p-6 flex flex-col gap-4">
          {formError && (
            <div className="flex items-center gap-2 p-3 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="notif-type-select" className="text-sm font-medium text-[var(--text-secondary)]">Type</label>
              <div className="relative">
                <select
                  id="notif-type-select"
                  aria-label="Notification Type"
                  value={formData.type}
                  onChange={e => setFormData({ ...formData, type: e.target.value as NotificationType })}
                  className="w-full bg-[var(--bg-card-hover)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-2 pr-9 text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-aqua-500 focus:border-sky-aqua-500 appearance-none cursor-pointer"
                >
                  <option value="info">Info</option>
                  <option value="warning">Warning</option>
                  <option value="alert">Alert</option>
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)] pointer-events-none" />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="notif-badge-input" className="text-sm font-medium text-[var(--text-secondary)]">Badge Text</label>
              <input
                id="notif-badge-input"
                aria-label="Badge Text"
                type="text"
                value={formData.badge}
                onChange={e => setFormData({ ...formData, badge: e.target.value })}
                placeholder="e.g. ROOM CHANGE"
                className="w-full bg-[var(--bg-card-hover)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-2 text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-aqua-500 focus:border-sky-aqua-500"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="notif-title-input" className="text-sm font-medium text-[var(--text-secondary)]">Title *</label>
            <input
              id="notif-title-input"
              aria-label="Title"
              type="text"
              required
              value={formData.title}
              onChange={e => setFormData({ ...formData, title: e.target.value })}
              placeholder="Notification title"
              className="w-full bg-[var(--bg-card-hover)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-2 text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-aqua-500 focus:border-sky-aqua-500"
            />
          </div>

          <div className="flex flex-col gap-1.5 p-3.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--bg-glass-border)] text-xs">
            <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
              <Clock className="w-4 h-4 text-sky-aqua-400 flex-shrink-0" />
              <div>
                <span className="font-bold text-[var(--text-primary)] block text-xs">Timestamp (Automatic)</span>
                <span className="text-[11px] text-[var(--text-muted)] font-mono">
                  {editingId
                    ? `Created ${getRelativeTimeString(formData.createdAt, formData.time)} (${formData.createdAt ? new Date(formData.createdAt).toLocaleString() : 'Legacy'})`
                    : 'Will be automatically stamped with current date and time upon creation'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="notif-details-textarea" className="text-sm font-medium text-[var(--text-secondary)]">Details</label>
            <textarea
              id="notif-details-textarea"
              aria-label="Details"
              value={formData.details}
              onChange={e => setFormData({ ...formData, details: e.target.value })}
              placeholder="Additional details..."
              rows={3}
              className="w-full bg-[var(--bg-card-hover)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-2 text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-aqua-500 focus:border-sky-aqua-500 resize-none"
            />
          </div>

          <div className="flex items-center gap-3 mt-2">
            <input
              type="checkbox"
              id="isImportant"
              checked={formData.isImportant}
              onChange={e => setFormData({ ...formData, isImportant: e.target.checked })}
              className="w-4 h-4 rounded border-[var(--bg-glass-border)] bg-[var(--bg-card-hover)] text-sky-aqua-500 focus:ring-sky-aqua-500 focus:ring-offset-[var(--bg-primary)]"
            />
            <label htmlFor="isImportant" className="text-sm font-medium text-[var(--text-secondary)] cursor-pointer">
              Mark as important
            </label>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-[var(--bg-glass)] text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors border border-[var(--bg-glass-border)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-sky-aqua-500 text-black hover:bg-sky-aqua-400 transition-colors disabled:opacity-50 active:scale-95 flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                'Save Notification'
              )}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}
