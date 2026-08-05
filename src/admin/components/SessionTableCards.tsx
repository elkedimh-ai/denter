import React from 'react';
import { Edit2, Trash2, Clock, MapPin, User, Calendar } from 'lucide-react';
import { Session } from '../../types/schedule';

interface SessionTableRowProps {
  session: Session;
  groupMap: Record<string, string>;
  getLocationName: (session: Session) => string;
  getProfessorName: (session: Session) => string;
  onEdit: (session: Session) => void;
  onDelete: (id: string) => void;
}

export const SessionTableRow: React.FC<SessionTableRowProps> = ({
  session,
  groupMap,
  getLocationName,
  getProfessorName,
  onEdit,
  onDelete,
}) => {
  return (
    <tr className="hover:bg-[var(--bg-card-hover)] transition-colors group">
      <td className="px-6 py-3 align-middle">
        <span className={`inline-block px-2.5 py-1 text-xs font-medium rounded-md pill-${session.type} capitalize`}>
          {session.type}
        </span>
      </td>
      <td className="px-6 py-3 align-middle max-w-[200px]">
        <div className="font-medium text-[var(--text-primary)] truncate">{session.title}</div>
        <div className="text-xs text-[var(--text-muted)] font-mono mt-0.5">{session.code}</div>
      </td>
      <td className="px-6 py-3 align-middle whitespace-nowrap">
        <div className="text-sm text-[var(--text-primary)]">{session.dayLabel}</div>
        <div className="flex items-center gap-1 text-xs text-[var(--text-muted)] font-mono mt-0.5">
          <Clock size={12} />
          {session.startTime} - {session.endTime}
        </div>
      </td>
      <td className="px-6 py-3 align-middle max-w-[150px]">
        <div className="flex items-center gap-1.5 text-sm text-[var(--text-secondary)] truncate">
          <MapPin size={14} className="shrink-0 text-[var(--text-muted)]" />
          <span className="truncate">{getLocationName(session)}</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] mt-1 truncate">
          <User size={14} className="shrink-0" />
          <span className="truncate">{getProfessorName(session)}</span>
        </div>
      </td>
      <td className="px-6 py-3 align-middle">
        <div className="flex flex-wrap gap-1">
          {session.groups.slice(0, 2).map((groupId) => (
            <span key={groupId} className="px-2 py-0.5 text-[10px] font-medium rounded bg-[var(--bg-primary)] border border-[var(--bg-glass-border)] text-[var(--text-secondary)]">
              {groupMap[groupId] || groupId}
            </span>
          ))}
          {session.groups.length > 2 && (
            <span className="px-2 py-0.5 text-[10px] font-medium rounded bg-[var(--bg-primary)] border border-[var(--bg-glass-border)] text-[var(--text-muted)]">
              +{session.groups.length - 2}
            </span>
          )}
        </div>
      </td>
      <td className="px-6 py-3 align-middle text-right">
        <div className="flex items-center justify-end gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(session)}
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2.5 text-[var(--text-muted)] hover:text-amber-500 hover:bg-amber-500/10 rounded-lg transition-colors"
            title="Edit Session"
            aria-label="Edit session"
          >
            <Edit2 size={16} />
          </button>
          <button
            onClick={() => onDelete(session.id)}
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2.5 text-[var(--text-muted)] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
            title="Delete Session"
            aria-label="Delete session"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </td>
    </tr>
  );
};

interface SessionMobileCardProps {
  session: Session;
  getLocationName: (session: Session) => string;
  getProfessorName: (session: Session) => string;
  onEdit: (session: Session) => void;
  onDelete: (id: string) => void;
}

export const SessionMobileCard: React.FC<SessionMobileCardProps> = ({
  session,
  getLocationName,
  getProfessorName,
  onEdit,
  onDelete,
}) => {
  return (
    <div className="p-4 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className={`inline-block px-2 py-0.5 text-[10px] font-medium rounded pill-${session.type} capitalize mb-2`}>
            {session.type}
          </span>
          <h3 className="font-semibold text-[var(--text-primary)] text-sm">{session.title}</h3>
          <p className="text-xs text-[var(--text-muted)] font-mono">{session.code}</p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onEdit(session)}
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2.5 text-[var(--text-muted)] hover:text-amber-500 bg-[var(--bg-primary)] rounded-lg transition-colors"
            aria-label="Edit session"
          >
            <Edit2 size={16} />
          </button>
          <button
            onClick={() => onDelete(session.id)}
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2.5 text-[var(--text-muted)] hover:text-red-500 bg-[var(--bg-primary)] rounded-lg transition-colors"
            aria-label="Delete session"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-2 text-xs text-[var(--text-secondary)] bg-[var(--bg-primary)] p-3 rounded-xl border border-[var(--bg-glass-border)]">
        <div className="flex items-center gap-1.5">
          <Calendar size={12} className="text-[var(--text-muted)]" />
          <span>{session.dayLabel}</span>
        </div>
        <div className="flex items-center gap-1.5 font-mono">
          <Clock size={12} className="text-[var(--text-muted)]" />
          <span>{session.startTime} - {session.endTime}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin size={12} className="text-[var(--text-muted)]" />
          <span className="truncate">{getLocationName(session)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <User size={12} className="text-[var(--text-muted)]" />
          <span className="truncate">{getProfessorName(session)}</span>
        </div>
      </div>
    </div>
  );
};
