import { useState, useRef, memo } from 'react';
import { ChevronLeft, ChevronRight, MapPin, User, Filter, Users } from 'lucide-react';
import { getGroupBadgeLabel, getProfessorName, getLocationName } from '../data/mockSchedule';
import { Group, Session, SessionType } from '../types/schedule';


export interface MixedCarouselProps {
  sessions: Session[];
  activeGroup: Group;
  onSelectSession: (session: Session) => void;
}

interface FilterOption {
  id: string;
  label: string;
}

interface TypeStyle {
  glow: string;
  pillClass: string;
}

const FILTER_OPTIONS: FilterOption[] = [
  { id: 'all', label: 'All Upcoming' },
  { id: 'today', label: 'Today Only' },
  { id: 'lecture', label: 'Cours' },
  { id: 'td', label: 'TDs' },
  { id: 'tp', label: 'TPs' },
  { id: 'exam', label: 'Exams' },
];

const getTypeStyle = (type: SessionType): TypeStyle => {
  switch (type) {
    case 'lecture':
      return {
        glow: 'glow-lecture',
        pillClass: 'pill-lecture',
      };
    case 'td':
      return {
        glow: 'glow-td',
        pillClass: 'pill-td',
      };
    case 'tp':
      return {
        glow: 'glow-tp',
        pillClass: 'pill-tp',
      };
    case 'exam':
      return {
        glow: 'glow-exam',
        pillClass: 'pill-exam',
      };
    default:
      return {
        glow: '',
        pillClass: 'bg-slate-500/20 text-slate-400',
      };
  }
};

function MixedCarousel({ sessions, activeGroup, onSelectSession }: MixedCarouselProps) {
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const carouselRef = useRef<HTMLDivElement | null>(null);

  const filteredSessions = sessions.filter((sess) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'today') return sess.dayLabel === 'Today';
    return sess.type === activeFilter;
  });

  const scroll = (direction: 'left' | 'right') => {
    if (carouselRef.current) {
      const scrollAmount = direction === 'left' ? -260 : 260;
      carouselRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <section className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
      
      {/* Header & Filter Bar */}
      <div className="flex items-center justify-between gap-2 mb-4 sm:mb-5">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-[var(--text-primary)] flex items-center gap-2">
            <span>Upcoming Stream</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[var(--bg-card)] text-amber-adaptive border border-[var(--bg-glass-border)] font-bold">
              {filteredSessions.length}
            </span>
          </h2>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            Prioritized for <span className="text-amber-adaptive font-bold">{activeGroup ? activeGroup.name : 'your group'}</span>
          </p>
        </div>

        {/* Scroll Buttons */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => scroll('left')}
            className="w-9 h-9 rounded-xl bg-[var(--bg-card)] border border-[var(--bg-glass-border)] text-[var(--text-secondary)] hover:text-sky-aqua-400 hover:border-sky-aqua-500/30 flex items-center justify-center transition-colors duration-200 active:scale-95"
            aria-label="Scroll stream left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="w-9 h-9 rounded-xl bg-[var(--bg-card)] border border-[var(--bg-glass-border)] text-[var(--text-secondary)] hover:text-sky-aqua-400 hover:border-sky-aqua-500/30 flex items-center justify-center transition-colors duration-200 active:scale-95"
            aria-label="Scroll stream right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Pills with High Contrast Theme Adaptability */}
      <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-2 no-scrollbar">
        <Filter className="w-3.5 h-3.5 text-[var(--text-muted)] flex-shrink-0 ml-1 mr-0.5" />
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            onClick={() => setActiveFilter(opt.id)}
            className={`px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-semibold font-mono whitespace-nowrap transition-colors duration-200 min-h-[36px] flex items-center ${
              activeFilter === opt.id
                ? 'bg-sky-aqua-500 text-black font-extrabold shadow-md shadow-sky-aqua-500/20 scale-102'
                : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--bg-glass-border)] hover:border-sky-aqua-500/40 hover:text-[var(--text-primary)]'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Stream Carousel */}
      {filteredSessions.length === 0 ? (
        <div className="glass-card p-6 text-center border-dashed border-[var(--bg-glass-border)]">
          <p className="text-xs text-[var(--text-muted)]">No sessions match the selected filter.</p>
        </div>
      ) : (
        <div
          ref={carouselRef}
          className="snap-carousel gap-4 sm:gap-5 py-2 px-0.5"
        >
          {filteredSessions.map((sess) => {
            const typeStyle = getTypeStyle(sess.type);
            const groupLabel = getGroupBadgeLabel(sess.groups);
            const isPromo = sess.groups.includes('group-promo') || sess.groups.length >= 4;
            const isDedicated = activeGroup && activeGroup.id !== 'all-groups' && sess.groups.includes(activeGroup.id) && !isPromo;
            const profName = getProfessorName(sess);
            const locName = getLocationName(sess);

            return (
              <div
                key={sess.id}
                role="button"
                tabIndex={0}
                aria-label={`View details for ${sess.title}, ${sess.typeLabel} on ${sess.dayLabel} from ${sess.startTime} to ${sess.endTime} at ${locName}`}
                onClick={() => onSelectSession(sess)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectSession(sess);
                  }
                }}
                style={{ contentVisibility: 'auto', containIntrinsicSize: '275px 190px' }}
                className={`w-[255px] sm:w-[275px] md:w-[290px] glass-card p-5 cursor-pointer flex flex-col justify-between transition-transform duration-300 ${typeStyle.glow} ${
                  isDedicated ? 'ring-1 ring-sky-aqua-500/40' : ''
                } hover:-translate-y-0.5 active:scale-[0.98]`}
              >
                {/* Top Badges */}
                <div>
                  <div className="flex items-center justify-between gap-1.5 mb-2">
                    <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-mono ${typeStyle.pillClass}`}>
                      {sess.typeLabel}
                    </span>
                    
                    {/* Group Badge */}
                    <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full flex items-center gap-1 pill-group">
                      <Users className="w-2.5 h-2.5 flex-shrink-0" />
                      {groupLabel}
                    </span>
                  </div>

                  {/* Time Display */}
                  <div className="flex items-baseline gap-1 mb-1.5">
                    <span className="text-xl sm:text-2xl font-black font-mono text-[var(--text-primary)]">
                      {sess.startTime}
                    </span>
                    <span className="text-xs font-mono text-[var(--text-muted)]">
                      - {sess.endTime}
                    </span>
                    <span className="text-[10px] font-mono text-[var(--text-muted)] ml-auto">
                      {sess.dayLabel}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="text-xs sm:text-sm font-bold text-[var(--text-primary)] line-clamp-2 leading-snug group-hover:text-sky-aqua-400 transition-colors">
                    {sess.title}
                  </h3>
                </div>

                {/* Bottom Meta */}
                <div className="mt-3 pt-2.5 border-t border-[var(--bg-glass-border)] space-y-1 text-[11px] text-[var(--text-secondary)]">
                  <div className="flex items-center gap-1.5 truncate">
                    <MapPin className="w-3 h-3 text-teal-adaptive flex-shrink-0" />
                    <span className="truncate font-medium text-[var(--text-primary)]">{locName}</span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate text-[var(--text-muted)]">
                    <User className="w-3 h-3 text-amber-adaptive flex-shrink-0" />
                    <span className="truncate">{profName}</span>
                  </div>
                </div>


              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default memo(MixedCarousel);
