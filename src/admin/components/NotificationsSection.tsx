import { useState, useRef } from 'react';
import type { FormEvent } from 'react';
import { Plus } from 'lucide-react';
import type { NotificationItem } from '../../types/schedule';
import { getRelativeTimeString } from '../../data/mockSchedule';
import { NotificationCard } from './NotificationCard';
import { NotificationDialog } from './NotificationDialog';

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

  const handleSubmit = async (e: FormEvent) => {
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">Notifications</h1>
          <p className="text-sm text-[var(--text-muted)]">Broadcast announcements and important schedule updates.</p>
        </div>
        <button
          onClick={() => openDialog()}
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-sky-aqua-500 hover:bg-sky-aqua-600 text-black font-semibold rounded-xl transition-colors shadow-lg shadow-sky-aqua-500/20"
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
            <NotificationCard
              key={item.id}
              item={item}
              onEdit={openDialog}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>

      <NotificationDialog
        dialogRef={dialogRef}
        editingId={editingId}
        formData={formData}
        setFormData={setFormData}
        isSubmitting={isSubmitting}
        formError={formError}
        onSubmit={handleSubmit}
        onClose={closeDialog}
      />
    </div>
  );
}
