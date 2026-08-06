import { Edit2, Trash2, AlertTriangle, AlertCircle, Info, Flame, Clock } from 'lucide-react';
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

interface NotificationCardProps {
  item: NotificationItem;
  onEdit: (item: NotificationItem) => void;
  onDelete: (id: string) => void;
}

export function NotificationCard({ item, onEdit, onDelete }: NotificationCardProps) {
  return (
    <div
      className={`glass-card p-4 flex items-start gap-4 transition-all hover:border-[var(--bg-glass-border)] ${
        item.isImportant ? 'border-l-4 border-l-red-500' : ''
      }`}
    >
      <div className="p-2 rounded-xl bg-[var(--bg-card)] shrink-0">
        {getNotificationIcon(item.type)}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase tracking-wider ${getNotificationBadgeClass(item.type)}`}>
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
          onClick={() => onEdit(item)}
          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2 rounded-lg hover:bg-[var(--bg-card-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          aria-label="Edit notification"
        >
          <Edit2 className="w-4 h-4" />
        </button>
        <button
          onClick={() => onDelete(item.id)}
          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2 rounded-lg hover:bg-red-500/10 text-[var(--text-secondary)] hover:text-red-400 transition-colors"
          aria-label="Delete notification"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
