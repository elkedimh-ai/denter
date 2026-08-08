import { useState, useEffect } from 'react';
import { X, Search, Calendar, MapPin, User, Users } from 'lucide-react';
import { getGroupBadgeLabel, getProfessorName, getLocationName } from '../data/mockSchedule';
import { Session, SessionType } from '../types/schedule';

export interface FullScheduleDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  sessions: Session[];
  onSelectSession: (session: Session) => void;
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

export default function FullScheduleDrawer({ isOpen, onClose, sessions, onSelectSession }: FullScheduleDrawerProps) {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('all');

  // Body scroll lock and Escape key listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredSessions = sessions.filter((s) => {
    const profName = getProfessorName(s);
    const locName = getLocationName(s);
    const matchesSearch = s.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          profName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          locName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || s.type === selectedType;
    return matchesSearch && matchesType;
  });


  return (
    <dialog 
      open
      aria-labelledby="drawer-schedule-title"
      className="fixed inset-0 z-50 flex justify-end w-full h-full max-w-none max-h-none m-0 border-none bg-transparent"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close drawer backdrop"
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-md animate-fadeIn cursor-default border-none"
      />
      <div 
        className="w-full max-w-xl bg-[var(--bg-primary)] border-l border-[var(--bg-glass-border)] h-full flex flex-col shadow-2xl animate-slideLeft z-10"
      >
        {/* Header */}
        <div className="p-3.5 sm:p-5 border-b border-[var(--bg-glass-border)] flex items-center justify-between glass-pill">
          <div>
            <h2 id="drawer-schedule-title" className="text-base sm:text-lg font-extrabold text-[var(--text-primary)] flex items-center gap-2">
              <Calendar className="w-4 h-4 text-amber-adaptive" />
              Full Promotion Schedule
            </h2>
            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
              Complete session directory prioritized for your group
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] rounded-full hover:bg-[var(--bg-glass-border)] transition-colors"
            aria-label="Close schedule drawer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="p-3.5 border-b border-[var(--bg-glass-border)] space-y-2.5 bg-[var(--bg-card)]">
          {/* Search Input */}
          <div className="relative">
            <label htmlFor="schedule-search-input" className="sr-only">
              Search schedule
            </label>
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-2.5" />
            <input
              id="schedule-search-input"
              type="text"
              aria-label="Search module, professor, or room"
              placeholder="Search module, professor, or room..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[var(--bg-primary)] border border-[var(--bg-glass-border)] text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-sky-aqua-500 focus:border-sky-aqua-500 transition-colors"
            />
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {['all', 'lecture', 'td', 'tp', 'exam'].map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-sans font-semibold uppercase tracking-wider whitespace-nowrap transition-colors ${
                  selectedType === type
                    ? 'bg-sky-aqua-500 text-black font-bold'
                    : 'bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--bg-glass-border)]'
                }`}
              >
                {type === 'all' ? 'All Types' : type}
              </button>
            ))}
          </div>
        </div>

        {/* Schedule List */}
        <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
          {filteredSessions.length === 0 ? (
            <div className="p-8 text-center text-xs text-[var(--text-muted)]">
              No sessions found matching your filter criteria.
            </div>
          ) : (
            filteredSessions.map((sess) => {
              const groupLabel = getGroupBadgeLabel(sess.groups);
              const profName = getProfessorName(sess);
              const locName = getLocationName(sess);

              return (
                <div
                  key={sess.id}
                  role="button"
                  tabIndex={0}
                  aria-label={`View details for ${sess.title}, ${sess.typeLabel} on ${sess.dayLabel} from ${sess.startTime} to ${sess.endTime} at ${locName}`}
                  onClick={() => {
                    onSelectSession(sess);
                    onClose();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectSession(sess);
                      onClose();
                    }
                  }}
                  className="glass-card p-3.5 hover:border-sky-aqua-500/40 cursor-pointer transition-colors duration-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 group"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {/* Group Badge */}
                      <span className="text-[9px] font-mono font-bold px-2 py-0.2 rounded pill-group flex items-center gap-1">
                        <Users className="w-2.5 h-2.5 text-indigo-500" />
                        {groupLabel}
                      </span>

                      {/* Type Badge */}
                      <span className={`text-[9px] font-mono font-bold uppercase px-2 py-0.2 rounded ${getPillClass(sess.type)}`}>
                        {sess.typeLabel}
                      </span>
                      <span className="text-[11px] font-mono text-[var(--text-muted)]">{sess.dayLabel}</span>
                    </div>

                    <h3 className="text-xs sm:text-sm font-bold text-[var(--text-primary)] group-hover:text-sky-aqua-400 transition-colors">
                      {sess.title}
                    </h3>

                    <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)] pt-0.5">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3 text-amber-adaptive" /> {profName}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-teal-adaptive" /> {locName}
                      </span>
                    </div>

                  </div>

                  <div className="text-left sm:text-right font-mono flex-shrink-0">
                    <div className="text-sm sm:text-base font-extrabold text-[var(--text-primary)]">
                      {sess.startTime}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)]">
                      - {sess.endTime}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

      </div>
    </dialog>
  );
}
