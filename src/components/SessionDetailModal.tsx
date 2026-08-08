import { useState, useEffect, useRef } from 'react';
import { X, Clock, MapPin, User, BookOpen, CalendarPlus, CheckCircle2, Users } from 'lucide-react';
import { getGroupBadgeLabel, getProfessorName, getLocationName } from '../data/mockSchedule';
import { Session, SessionType } from '../types/schedule';

export interface SessionDetailModalProps {
  session: Session | null;
  onClose: () => void;
}

const getPillClass = (type: SessionType): string => {
  switch (type) {
    case 'lecture': return 'pill-lecture';
    case 'td': return 'pill-td';
    case 'tp': return 'pill-tp';
    case 'exam': return 'pill-exam';
    default: return 'pill-lecture';
  }
};

export default function SessionDetailModal({ session, onClose }: SessionDetailModalProps) {
  const [addedToCalendar, setAddedToCalendar] = useState<boolean>(false);

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Body scroll lock and Escape key listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    if (session) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [session]);

  if (!session) return null;

  const handleAddToCalendar = () => {
    setAddedToCalendar(true);
    setTimeout(() => setAddedToCalendar(false), 3000);
  };

  const groupLabel = getGroupBadgeLabel(session.groups);
  const professorName = getProfessorName(session);
  const locationName = getLocationName(session);

  return (
    <dialog 
      open
      aria-labelledby="modal-session-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3.5 sm:p-4 w-full h-full max-w-none max-h-none m-0 border-none bg-transparent"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close modal backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-black/80 backdrop-blur-md animate-fadeIn cursor-default border-none"
      />
      <div 
        className="w-full max-w-lg bg-[var(--bg-card)] border border-[var(--bg-glass-border)] rounded-2xl p-4 sm:p-6 shadow-2xl animate-scaleUp overflow-hidden relative z-10"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3.5 right-3.5 w-9 h-9 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-full hover:bg-[var(--bg-glass-border)] transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Top Badges */}
        <div className="flex items-center gap-2 flex-wrap mb-3">
          
          {/* Group Pill */}
          <span className="text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full pill-group flex items-center gap-1">
            <Users className="w-3 h-3 text-indigo-500" />
            {groupLabel}
          </span>

          {/* Type Pill */}
          <span className={`text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full ${getPillClass(session.type)}`}>
            {session.typeLabel}
          </span>

          <span className="text-[10px] font-mono text-[var(--text-muted)] bg-[var(--bg-primary)] px-2 py-0.5 rounded border border-[var(--bg-glass-border)]">
            {session.code}
          </span>
        </div>

        {/* Title */}
        <h2 id="modal-session-title" className="text-lg sm:text-xl font-black text-[var(--text-primary)] leading-tight mb-4">
          {session.title}
        </h2>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 p-3.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--bg-glass-border)] text-xs">
          <div className="flex items-center gap-2 text-[var(--text-primary)]">
            <Clock className="w-4 h-4 text-amber-adaptive flex-shrink-0" />
            <div>
              <div className="font-bold font-mono text-sm">{session.startTime} - {session.endTime}</div>
              <div className="text-[10px] text-[var(--text-muted)]">{session.dayLabel}</div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[var(--text-primary)]">
            <MapPin className="w-4 h-4 text-teal-adaptive flex-shrink-0" />
            <div>
              <div className="font-bold">{locationName}</div>
              <div className="text-[10px] text-[var(--text-muted)]">Room / Amphitheater</div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[var(--text-primary)] sm:col-span-2">
            <User className="w-4 h-4 text-amber-adaptive flex-shrink-0" />
            <div>
              <div className="font-semibold">{professorName}</div>
              <div className="text-[10px] text-[var(--text-muted)]">Lead Professor</div>
            </div>
          </div>
        </div>


        {/* Description / Objectives */}
        <div className="space-y-3 mb-5 text-xs text-[var(--text-secondary)] leading-relaxed">
          <div>
            <h4 className="font-sans text-[10px] uppercase font-bold text-[var(--text-muted)] mb-1">Overview</h4>
            <p>{session.description}</p>
          </div>

          {session.materialsNeeded && (
            <div className="p-3 rounded-lg bg-sky-aqua-500/10 border border-sky-aqua-500/20 flex items-start gap-2 text-sky-aqua-400">
              <BookOpen className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block text-[11px]">Required Materials:</span>
                <span className="text-[11px] opacity-90">{session.materialsNeeded}</span>
              </div>
            </div>
          )}
        </div>

        {/* Action Button */}
        <button
          onClick={handleAddToCalendar}
          className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs font-sans transition-all flex items-center justify-center gap-2 min-h-[44px] ${
            addedToCalendar
              ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/25'
              : 'bg-sky-aqua-500 hover:bg-sky-aqua-400 text-black shadow-lg shadow-sky-aqua-500/25 active:scale-98'
          }`}
        >
          {addedToCalendar ? (
            <>
              <CheckCircle2 className="w-4 h-4" /> Added to Personal Schedule (.ics)
            </>
          ) : (
            <>
              <CalendarPlus className="w-4 h-4" /> Add to Calendar / Remind Me
            </>
          )}
        </button>

      </div>
    </dialog>
  );
}
