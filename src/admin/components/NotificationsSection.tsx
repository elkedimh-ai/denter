import React, { useState, useRef } from 'react';
import { Bell, Plus, Edit2, Trash2, AlertTriangle, AlertCircle, Info, X, ChevronDown } from 'lucide-react';
import type { NotificationItem, NotificationType } from '../../types/schedule';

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
    time: '',
    details: '',
    isImportant: false
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openDialog = (notification?: NotificationItem) => {
    if (notification) {
      setEditingId(notification.id);
      setFormData({
        type: notification.type,
        badge: notification.badge,
        title: notification.title,
        time: notification.time,
        details: notification.details,
        isImportant: notification.isImportant
      });
    } else {
      setEditingId(null);
      setFormData({
        type: 'info',
        badge: '',
        title: '',
        time: '',
        details: '',
        isImportant: false
      });
    }
    dialogRef.current?.showModal();
  };

  const closeDialog = () => {
    dialogRef.current?.close();
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingId) {
        await onUpdateNotification(editingId, formData);
      } else {
        await onCreateNotification(formData);
      }
      closeDialog();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    await onDeleteNotification(id);
  };

  const getIcon = (type: NotificationType) => {
    switch (type) {
      case 'alert': return <AlertTriangle className="w-5 h-5 text-red-400" />;
      case 'warning': return <AlertCircle className="w-5 h-5 text-amber-400" />;
      case 'info': return <Info className="w-5 h-5 text-blue-400" />;
    }
  };

  const getBadgeClass = (type: NotificationType) => {
    switch (type) {
      case 'alert': return 'bg-red-500/20 text-red-400 border border-red-500/30';
      case 'warning': return 'bg-amber-500/20 text-amber-400 border border-amber-500/30';
      case 'info': return 'bg-blue-500/20 text-blue-400 border border-blue-500/30';
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-[var(--bg-glass)] border border-[var(--bg-glass-border)]">
            <Bell className="w-5 h-5 text-[var(--text-primary)]" />
          </div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Notifications</h2>
          <span className="px-2 py-1 rounded-full bg-[var(--bg-glass)] text-xs font-medium text-[var(--text-secondary)] border border-[var(--bg-glass-border)]">
            {notifications.length}
          </span>
        </div>
        <button
          onClick={() => openDialog()}
          className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 text-black font-semibold rounded-xl hover:bg-amber-400 transition-colors active:scale-95 shadow-lg shadow-amber-500/20"
        >
          <Plus className="w-4 h-4" />
          New Notification
        </button>
      </div>

      <div className="flex flex-col gap-4">
        {notifications.length === 0 ? (
          <div className="glass-card p-8 flex flex-col items-center justify-center text-center gap-3">
            <Bell className="w-8 h-8 text-[var(--text-muted)]" />
            <p className="text-[var(--text-secondary)]">No notifications — students are all caught up</p>
          </div>
        ) : (
          notifications.map(notif => (
            <div key={notif.id} className="glass-card p-5 flex items-start gap-4 hover:border-indigo-500/30 transition-colors group">
              <div className="mt-1">{getIcon(notif.type)}</div>
              <div className="flex-1 flex flex-col gap-1">
                <div className="flex items-center gap-2 flex-wrap">
                  {notif.badge && (
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase ${getBadgeClass(notif.type)}`}>
                      {notif.badge}
                    </span>
                  )}
                  {notif.isImportant && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase bg-red-500 text-white">
                      Important
                    </span>
                  )}
                  <span className="text-sm font-medium font-mono text-[var(--text-muted)] ml-auto">
                    {notif.time}
                  </span>
                </div>
                <h3 className="font-bold text-[var(--text-primary)] mt-1">{notif.title}</h3>
                {notif.details && (
                  <p className="text-sm text-[var(--text-secondary)] mt-1 line-clamp-2">{notif.details}</p>
                )}
              </div>
              <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => openDialog(notif)}
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2.5 rounded-lg hover:bg-[var(--bg-card-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                  aria-label="Edit notification"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(notif.id)}
                  className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2.5 rounded-lg hover:bg-red-500/10 text-[var(--text-secondary)] hover:text-red-400 transition-colors"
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
        className="bg-transparent p-0 m-auto rounded-2xl w-full max-w-lg backdrop:bg-black/60 backdrop:backdrop-blur-sm open:flex"
      >
        <div className="glass-card w-full flex flex-col relative">
          <div className="flex items-center justify-between p-6 border-b border-[var(--bg-glass-border)]">
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              {editingId ? 'Edit Notification' : 'Create Notification'}
            </h2>
            <button onClick={closeDialog} className="p-1 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-[var(--text-secondary)]">Type</label>
                <div className="relative">
                  <select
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
                <label className="text-sm font-medium text-[var(--text-secondary)]">Badge Text</label>
                <input
                  type="text"
                  value={formData.badge}
                  onChange={e => setFormData({ ...formData, badge: e.target.value })}
                  placeholder="e.g. ROOM CHANGE"
                  className="w-full bg-[var(--bg-card-hover)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-2 text-[var(--text-primary)] focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-[var(--text-secondary)]">Title *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                placeholder="Notification title"
                className="w-full bg-[var(--bg-card-hover)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-2 text-[var(--text-primary)] focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-[var(--text-secondary)]">Time *</label>
              <input
                type="text"
                required
                value={formData.time}
                onChange={e => setFormData({ ...formData, time: e.target.value })}
                placeholder="e.g. 10 mins ago"
                className="w-full bg-[var(--bg-card-hover)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-2 text-[var(--text-primary)] focus:outline-none focus:border-indigo-500 font-mono text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-[var(--text-secondary)]">Details</label>
              <textarea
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
                className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-amber-500 text-black hover:bg-amber-400 transition-colors disabled:opacity-50 active:scale-95"
              >
                {isSubmitting ? 'Saving...' : 'Save Notification'}
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </div>
  );
}
