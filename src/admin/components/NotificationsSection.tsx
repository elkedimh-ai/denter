import React, { useState, useRef } from 'react';
import { Plus, Edit2, Trash2, AlertTriangle, AlertCircle, Info, X, ChevronDown, Flame, Clock } from 'lucide-react';
import type { NotificationItem, NotificationType } from '../../types/schedule';
import { getRelativeTimeString } from '../../data/mockSchedule';

const getNotificationIcon = (type: NotificationType) => {
  switch (type) {
    case 'alert': return <AlertTriangle className="w-5 h-5 text-red-400" />;
    case 'warning': return <AlertCircle className="w-5 h-5 text-amber-400" />;
    case 'info': return <Info className="w-5 h-5 text-blue-400" />;
  }
};

const getNotificationBadgeClass = (type: NotificationType) => {
  switch (type) {
    case 'alert': return 'bg-red-500/20 text-red-400 border border-red-500/30';
    case 'warning': return 'bg-amber-500/20 text-amber-400 border border-amber-500/30';
    case 'info': return 'bg-blue-500/20 text-blue-400 border border-blue-500/30';
  }
};

interface NotificationsSectionProps {
  notifications: NotificationItem[];
  onCreateNotification: (data: Omit<NotificationItem, 'id'>) => Promise<void>;
  onUpdateNotification: (id: string, data: Partial<NotificationItem>) => Promise<void>;
  onDeleteNotification: (id: string) => Promise<void>;
}

export function NotificationsSection({
  notifications,
  onCreateNotification,
  onUpdateNotification,
  onDeleteNotification
}: NotificationsSectionProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Omit<NotificationItem, 'id'>>({
    type: 'info',
    badge: '',
    title: '',
    time: 'Just now',
    details: '',
    isImportant: false,
    createdAt: undefined
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const openDialog = (notification?: NotificationItem) => {
    setFormError(null);
    if (notification) {
      setEditingId(notification.id);
      setFormData({
        type: notification.type,
        badge: notification.badge,
        title: notification.title,
        time: notification.time,
        details: notification.details,
        isImportant: notification.isImportant,
        createdAt: notification.createdAt
      });
    } else {
      setEditingId(null);
      setFormData({
        type: 'info',
        badge: '',
        title: '',
        time: 'Just now',
        details: '',
        isImportant: false,
        createdAt: undefined
      });
    }
    dialogRef.current?.showModal();
  };

  const closeDialog = () => {
    dialogRef.current?.close();
    setEditingId(null);
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
    try {
      if (editingId) {
        const createdAtToUse = formData.createdAt || new Date().toISOString();
        const computedTime = getRelativeTimeString(createdAtToUse, formData.time);
        await onUpdateNotification(editingId, {
          ...formData,
          createdAt: createdAtToUse,
          time: computedTime
        });
      } else {
        const newCreatedAt = new Date().toISOString();
        await onCreateNotification({
          ...formData,
          createdAt: newCreatedAt,
          time: 'Just now'
        });
      }
      closeDialog();
    } catch (err) {
      console.error(err);
      setFormError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await onDeleteNotification(id);
    } catch (err) {
      console.error(err);
    }
  };

  const getIcon = getNotificationIcon;
  const getBadgeClass = getNotificationBadgeClass;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Notifications</h1>
          <p className="text-sm text-[var(--text-muted)]">Broadcast announcements and important schedule updates.</p>
        </div>
        <button
          onClick={() => openDialog()}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-medium rounded-xl transition-colors shadow-lg shadow-amber-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>New Notification</span>
        </button>
      </div>

      <div className="grid gap-3">
        {notifications.length === 0 ? (
          <div className="glass-card p-12 text-center text-[var(--text-muted)]">
            No notifications created yet. Click "New Notification" to add one.
          </div>
        ) : (
          notifications.map((item) => (
            <div
              key={item.id}
              className={`glass-card p-4 flex items-start gap-4 transition-all hover:border-[var(--bg-glass-border)] ${
                item.isImportant ? 'border-l-4 border-l-red-500' : ''
              }`}
            >
              <div className="p-2 rounded-xl bg-[var(--bg-card)] shrink-0">
                {getIcon(item.type)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider ${getBadgeClass(item.type)}`}>
                    {item.badge || item.type}
                  </span>
                  {item.isImportant && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider bg-red-500/20 text-red-400 border border-red-500/30 flex items-center gap-1">
                      <Flame className="w-3 h-3" /> Important
                    </span>
                  )}
                  <span className="text-xs text-[var(--text-muted)] flex items-center gap-1 ml-auto">
                    <Clock className="w-3.5 h-3.5" />
                    {getRelativeTimeString(item.createdAt, item.time)}
                  </span>
                </div>

                <h3 className="text-base font-semibold text-[var(--text-primary)] mb-1">
                  {item.title}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] line-clamp-2">
                  {item.details}
                </p>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => openDialog(item)}
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2 rounded-lg hover:bg-[var(--bg-card-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                  aria-label="Edit notification"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2 rounded-lg hover:bg-red-500/10 text-[var(--text-secondary)] hover:text-red-400 transition-colors"
                  aria-label="Delete notification"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="notif-modal-title"
        className="bg-transparent p-0 m-auto rounded-2xl w-full max-w-lg backdrop:bg-black/60 backdrop:backdrop-blur-sm open:flex"
      >
        <div className="glass-card w-full flex flex-col relative">
          <div className="flex items-center justify-between p-6 border-b border-[var(--bg-glass-border)]">
            <h2 id="notif-modal-title" className="text-xl font-bold text-[var(--text-primary)]">
              {editingId ? 'Edit Notification' : 'Create Notification'}
            </h2>
            <button type="button" onClick={closeDialog} aria-label="Close modal" className="p-1 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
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
                    className="w-full bg-[var(--bg-card-hover)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-2 pr-9 text-[var(--text-primary)] focus:outline-none focus:border-indigo-500 appearance-none cursor-pointer"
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
                  className="w-full bg-[var(--bg-card-hover)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-2 text-[var(--text-primary)] focus:outline-none focus:border-indigo-500"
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
                className="w-full bg-[var(--bg-card-hover)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-2 text-[var(--text-primary)] focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex flex-col gap-1.5 p-3.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--bg-glass-border)] text-xs">
              <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
                <Clock className="w-4 h-4 text-amber-500 flex-shrink-0" />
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
                className="w-full bg-[var(--bg-card-hover)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-2 text-[var(--text-primary)] focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            <div className="flex items-center gap-3 mt-2">
              <input
                type="checkbox"
                id="isImportant"
                checked={formData.isImportant}
                onChange={e => setFormData({ ...formData, isImportant: e.target.checked })}
                className="w-4 h-4 rounded border-[var(--bg-glass-border)] bg-[var(--bg-card-hover)] text-indigo-600 focus:ring-indigo-500 focus:ring-offset-[var(--bg-primary)]"
              />
              <label htmlFor="isImportant" className="text-sm font-medium text-[var(--text-secondary)] cursor-pointer">
                Mark as important
              </label>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={closeDialog}
                className="px-4 py-2 rounded-lg bg-[var(--bg-glass)] text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors border border-[var(--bg-glass-border)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-amber-500 text-black hover:bg-amber-400 transition-colors disabled:opacity-50 active:scale-95 flex items-center gap-2"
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
    </div>
  );
}
