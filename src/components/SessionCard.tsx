import { Session, SessionType } from '../types/schedule';
import { getGroupBadgeLabel, getProfessorName, getLocationName } from '../data/mockSchedule';
import { User, MapPin, Users } from 'lucide-react';

export interface SessionCardProps {
  session: Session;
  onSelectSession: (session: Session) => void;
  getPillClass: (type: SessionType) => string;
  getGlowClass: (type: SessionType) => string;
}

export function SessionCard({ session, onSelectSession, getPillClass, getGlowClass }: SessionCardProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onSelectSession(session)}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onSelectSession(session)}
      className={`glass-card rounded-xl p-3 flex flex-row items-center justify-between cursor-pointer hover:border-sky-aqua-500/40 transition-colors relative overflow-hidden ${getGlowClass(session.type)}`}
    >
      <div className="flex flex-col flex-grow pr-3">
        <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
          <span className={`${getPillClass(session.type)} text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded`}>
            {session.typeLabel || session.type}
          </span>
          {session.groups && session.groups.length > 0 && (
            <span className="pill-group text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded flex items-center gap-1">
              <Users className="w-2.5 h-2.5" />
              {getGroupBadgeLabel(session.groups)}
            </span>
          )}
        </div>
        <h3 className="text-sm font-bold text-[var(--text-primary)] mb-1 leading-tight">
          {session.title}
        </h3>
        <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)] flex-wrap">
          <div className="flex items-center gap-1">
            <User className="w-3 h-3 text-amber-adaptive" />
            <span>{getProfessorName(session)}</span>
          </div>
          <div className="flex items-center gap-1">
            <MapPin className="w-3 h-3 text-teal-adaptive" />
            <span>{getLocationName(session)}</span>
          </div>
        </div>
      </div>
      
      <div className="flex flex-col items-end justify-center min-w-[60px]">
        <span className="text-base font-extrabold font-mono text-[var(--text-primary)] leading-none mb-1">
          {session.startTime}
        </span>
        <span className="text-[10px] font-mono text-[var(--text-muted)] leading-none">
          {session.endTime}
        </span>
      </div>
    </div>
  );
}
