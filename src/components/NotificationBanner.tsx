import { useState } from 'react';
import { AlertTriangle, Info, X, ChevronRight } from 'lucide-react';
import { NotificationItem } from '../types/schedule';
import { getRelativeTimeString } from '../data/mockSchedule';

export interface NotificationBannerProps {
  notifications: NotificationItem[];
  onDismiss: (id: string) => void;
}

export default function NotificationBanner({ notifications, onDismiss }: NotificationBannerProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [dismissingIds, setDismissingIds] = useState<Set<string>>(new Set());

  if (!notifications || notifications.length === 0) return null;

  const handleStartDismiss = (id: string) => {
    // Add to dismissing set to trigger slideOutRight CSS animation
    setDismissingIds((prev) => new Set(prev).add(id));

    // Wait for 280ms exit animation to complete before removing from state
    setTimeout(() => {
      onDismiss(id);
      setDismissingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 280);
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-2">
      <div className="space-y-2.5">
        {notifications.map((notif) => {
          const isExpanded = expandedId === notif.id;
          const isImportant = notif.isImportant;
          const isDismissing = dismissingIds.has(notif.id);

          return (
            <div
              key={notif.id}
              className={`relative overflow-hidden rounded-xl glass-pill p-3.5 sm:p-4 border transition-colors duration-300 ${
                isDismissing ? 'animate-slideOutRight' : ''
              } ${
                isImportant
                  ? 'border-amber-500/40 bg-gradient-to-r from-amber-500/10 via-[var(--bg-card)] to-[var(--bg-card)] shadow-md shadow-amber-500/5'
                  : 'border-[var(--bg-glass-border)] bg-[var(--bg-card)]'
              }`}
            >
              <div className="flex items-start justify-between gap-2.5">
                <div 
                  role="button"
                  tabIndex={0}
                  className="flex items-start gap-2.5 flex-1 cursor-pointer" 
                  onClick={() => setExpandedId(isExpanded ? null : notif.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setExpandedId(isExpanded ? null : notif.id);
                    }
                  }}
                >
                  
                  {/* Icon Badge */}
                  <div className={`p-1.5 rounded-lg flex-shrink-0 mt-0.5 ${
                    isImportant ? 'bg-amber-500/20 text-amber-400' : 'bg-indigo-500/15 text-indigo-400'
                  }`}>
                    {isImportant ? (
                      <AlertTriangle className="w-3.5 h-3.5 animate-pulse" />
                    ) : (
                      <Info className="w-3.5 h-3.5" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[9px] font-extrabold uppercase px-2 py-0.2 rounded-full font-mono tracking-wider ${
                        isImportant
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                      }`}>
                        {notif.badge}
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)]">{getRelativeTimeString(notif.createdAt, notif.time)}</span>
                    </div>

                    <h4 className="text-xs font-semibold text-[var(--text-primary)] mt-0.5 line-clamp-1">
                      {notif.title}
                    </h4>

                    {isExpanded && (
                      <p className="text-xs text-[var(--text-secondary)] mt-2 pt-2 border-t border-[var(--bg-glass-border)] leading-relaxed animate-fadeIn">
                        {notif.details}
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : notif.id)}
                    className="w-8 h-8 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-lg hover:bg-[var(--bg-glass-border)] transition-colors"
                    title={isExpanded ? 'Collapse' : 'Expand details'}
                  >
                    <ChevronRight className={`w-4 h-4 transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`} />
                  </button>
                  <button
                    onClick={() => handleStartDismiss(notif.id)}
                    className="w-8 h-8 flex items-center justify-center text-[var(--text-muted)] hover:text-red-400 rounded-lg hover:bg-red-500/10 transition-colors duration-200 active:scale-90"
                    aria-label="Dismiss notification"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
