import { useState, useEffect, memo } from 'react';
import { Clock, MapPin, User, Sparkles, BookOpen, ArrowUpRight, Users } from 'lucide-react';
import { getGroupBadgeLabel, getProfessorName, getLocationName } from '../data/mockSchedule';
import { parseSessionStartDate } from '../admin/components/sessionFormHelpers';
import { Session, SessionType } from '../types/schedule';


export interface HeroSessionProps {
  session: Session | null;
  onSelectSession: (session: Session) => void;
}

interface TypeStyle {
  pillClass: string;
  glowClass: string;
  accentColor: string;
  label: string;
}

const TYPE_STYLES: Record<SessionType, TypeStyle> = {
  lecture: {
    pillClass: 'pill-lecture',
    glowClass: 'glow-lecture',
    accentColor: '#f59e0b',
    label: 'Cours / Amphi',
  },
  td: {
    pillClass: 'pill-td',
    glowClass: 'glow-td',
    accentColor: '#14b8a6',
    label: 'TD (Directed Work)',
  },
  tp: {
    pillClass: 'pill-tp',
    glowClass: 'glow-tp',
    accentColor: '#8b5cf6',
    label: 'TP (Practical Lab)',
  },
  exam: {
    pillClass: 'pill-exam',
    glowClass: 'glow-exam',
    accentColor: '#ef4444',
    label: 'Contrôle / Exam',
  },
};

function HeroSession({ session, onSelectSession }: HeroSessionProps) {
  const [timeLeftStr, setTimeLeftStr] = useState<string>('');
  const [progressPercent, setProgressPercent] = useState<number>(0);

  useEffect(() => {
    if (!session) return;
    const startDate = parseSessionStartDate(session.date, session.startTime, session.startDateObj);
    if (!startDate) return;

    const updateTimer = () => {
      const now = new Date();
      const diffMs = startDate.getTime() - now.getTime();

      if (diffMs <= 0) {
        setTimeLeftStr('IN SESSION NOW');
        setProgressPercent(65);
      } else {
        const totalSec = Math.floor(diffMs / 1000);
        const hours = Math.floor(totalSec / 3600);
        const mins = Math.floor((totalSec % 3600) / 60);
        const secs = totalSec % 60;

        if (hours > 0) {
          setTimeLeftStr(`Starts in ${hours}h ${mins}m ${secs}s`);
        } else {
          setTimeLeftStr(`Starts in ${mins}m ${secs}s`);
        }

        const maxWindowMs = 4 * 3600 * 1000;
        const progress = Math.max(0, Math.min(100, (1 - diffMs / maxWindowMs) * 100));
        setProgressPercent(progress);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [session]);

  if (!session) {
    return (
      <div className="w-full max-w-6xl mx-auto px-3.5 py-4">
        <div className="glass-card p-6 text-center border-dashed border-amber-500/20">
          <Sparkles className="w-6 h-6 text-amber-adaptive mx-auto mb-2 opacity-50" />
          <h3 className="text-base font-bold text-[var(--text-primary)]">No Upcoming Sessions</h3>
          <p className="text-xs text-[var(--text-muted)] mt-1">There are no more scheduled sessions for your group today.</p>
        </div>
      </div>
    );
  }

  const style = TYPE_STYLES[session.type] || TYPE_STYLES.lecture;
  const groupLabel = getGroupBadgeLabel(session.groups);
  const professorName = getProfessorName(session);
  const locationName = getLocationName(session);

  return (
    <section className="w-full max-w-6xl mx-auto px-3.5 py-2.5 sm:py-4">
      
      {/* Section Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping"></span>
          <h2 className="text-[11px] sm:text-xs font-mono uppercase tracking-wider text-amber-adaptive font-extrabold">
            Next Session for {groupLabel}
          </h2>
        </div>
        <span className="text-[11px] sm:text-xs font-mono text-[var(--text-muted)]">
          {session.dayLabel} • {session.startTime} - {session.endTime}
        </span>
      </div>

      {/* Hero Card */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelectSession(session)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelectSession(session);
          }
        }}
        className={`group relative overflow-hidden glass-card p-4 sm:p-6 cursor-pointer transition-transform duration-300 ${style.glowClass} hover:scale-[1.005] active:scale-[0.99]`}
      >
        {/* Ambient Glow */}
        <div 
          className="absolute -right-16 -top-16 w-56 h-56 rounded-full blur-3xl opacity-15 pointer-events-none transition-opacity group-hover:opacity-25"
          style={{ backgroundColor: style.accentColor }}
        ></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
          
          {/* Main Content */}
          <div className="flex-1 space-y-2.5">
            
            {/* Badges Row with Adaptive Contrast Pills */}
            <div className="flex items-center gap-2 flex-wrap">
              
              {/* Group Pill */}
              <span className="text-[10px] sm:text-xs font-mono font-bold uppercase px-2.5 py-0.5 rounded-full pill-group flex items-center gap-1">
                <Users className="w-3 h-3 text-indigo-500 flex-shrink-0" />
                {groupLabel}
              </span>

              {/* Type Pill */}
              <span className={`text-[11px] sm:text-xs uppercase tracking-wider px-2.5 py-0.5 rounded-full font-mono ${style.pillClass}`}>
                {session.typeLabel || style.label}
              </span>

              {/* Module Code */}
              <span className="text-[10px] sm:text-xs font-mono text-[var(--text-muted)] bg-[var(--bg-primary)] px-2 py-0.5 rounded-md border border-[var(--bg-glass-border)]">
                {session.code}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-[var(--text-primary)] tracking-tight group-hover:text-amber-500 transition-colors leading-snug">
              {session.title}
            </h1>

            {/* Meta Row: Professor & Room */}
            <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)] flex-wrap pt-0.5">
              <div className="flex items-center gap-1 font-medium">
                <User className="w-3.5 h-3.5 text-amber-adaptive" />
                <span>{professorName}</span>
              </div>
              <div className="flex items-center gap-1 font-medium">
                <MapPin className="w-3.5 h-3.5 text-teal-adaptive" />
                <span className="text-[var(--text-primary)] font-semibold">{locationName}</span>
              </div>
            </div>


            {/* Materials Hint */}
            {session.materialsNeeded && (
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-[var(--text-muted)] pt-1.5 border-t border-[var(--bg-glass-border)]">
                <BookOpen className="w-3 h-3 text-amber-adaptive flex-shrink-0" />
                <span className="truncate">{session.materialsNeeded}</span>
              </div>
            )}
          </div>

          {/* Right Side: Display Time Numerals & Live Countdown */}
          <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-between self-stretch gap-2.5 pt-2 md:pt-0 border-t md:border-t-0 md:border-l border-[var(--bg-glass-border)] md:pl-6">
            
            {/* Display Numerals */}
            <div className="text-left md:text-right">
              <div className="text-3xl sm:text-4xl md:text-5xl font-black font-mono tracking-tight text-[var(--text-primary)] leading-none">
                {session.startTime}
              </div>
              <p className="text-[10px] sm:text-xs text-[var(--text-muted)] font-mono tracking-wide uppercase mt-0.5">
                {session.dayLabel} Schedule
              </p>
            </div>

            {/* Countdown Pill */}
            <div className="flex flex-col items-end w-auto">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full pill-lecture font-mono font-bold text-xs shadow-sm animate-pulse-subtle">
                <Clock className="w-3.5 h-3.5 flex-shrink-0" />
                <span>{timeLeftStr}</span>
                <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>

              {/* Progress bar */}
              <div className="w-full h-1 bg-slate-800/30 rounded-full mt-1.5 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-amber-500 to-teal-500 transition-[width] duration-1000"
                  style={{ width: `${Math.max(10, progressPercent)}%` }}
                ></div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}

export default memo(HeroSession);
