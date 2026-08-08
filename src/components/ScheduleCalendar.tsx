import { useState, useMemo, useEffect, useCallback } from 'react';
import { Session, SessionType } from '../types/schedule';
import { getProfessorName, getLocationName } from '../data/mockSchedule';
import { api, rpcItemToSession } from '../services/api';
import { ChevronLeft, ChevronRight, Calendar, CalendarDays, Search, CalendarOff } from 'lucide-react';
import { SessionCard } from './SessionCard';
import { MonthGrid } from './MonthGrid';

export interface ScheduleCalendarProps {
  sessions?: Session[];
  activeGroupCode?: string;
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

const getGlowClass = (type: SessionType): string => {
  switch (type) {
    case 'lecture': return 'glow-lecture';
    case 'td': return 'glow-td';
    case 'tp': return 'glow-tp';
    case 'exam': return 'glow-exam';
    default: return 'glow-lecture';
  }
};

const getTypeDotClass = (type: SessionType): string => {
  switch (type) {
    case 'lecture': return 'bg-amber-500';
    case 'td': return 'bg-teal-500';
    case 'tp': return 'bg-violet-500';
    case 'exam': return 'bg-red-500';
    default: return 'bg-amber-500';
  }
};

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  const day = new Date(year, month, 1).getDay();
  return day === 0 ? 6 : day - 1;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function ScheduleCalendar({ sessions: initialSessions = [], activeGroupCode, onSelectSession }: ScheduleCalendarProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<'daily' | 'monthly'>('daily');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [fetchedMonthSessions, setFetchedMonthSessions] = useState<Session[] | null>(null);

  const currentYear = selectedDate.getFullYear();
  const currentMonth = selectedDate.getMonth();

  const loadMonthSchedule = useCallback(async (year: number, month: number, groupCode?: string) => {
    const { data } = await api.fetchScheduleStreamMonthCached(groupCode, year, month, {
      onRevalidate: (freshData) => {
        if (freshData) {
          setFetchedMonthSessions(freshData.map(rpcItemToSession));
        }
      },
    });
    if (data) {
      setFetchedMonthSessions(data.map(rpcItemToSession));
    }
  }, []);

  useEffect(() => {
    loadMonthSchedule(currentYear, currentMonth, activeGroupCode);
  }, [currentYear, currentMonth, activeGroupCode, loadMonthSchedule]);

  const activeSessions = fetchedMonthSessions !== null ? fetchedMonthSessions : initialSessions;

  const handlePrev = () => {
    const newDate = new Date(selectedDate);
    if (viewMode === 'daily') {
      newDate.setDate(newDate.getDate() - 1);
    } else {
      newDate.setDate(1);
      newDate.setMonth(newDate.getMonth() - 1);
    }
    setSelectedDate(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(selectedDate);
    if (viewMode === 'daily') {
      newDate.setDate(newDate.getDate() + 1);
    } else {
      newDate.setDate(1);
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setSelectedDate(newDate);
  };

  const setTodayDate = () => {
    setSelectedDate(new Date());
  };

  // Filtered sessions for Daily View (Single pass iteration)
  const dailySessions = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return activeSessions
      .filter((s) => {
        if (!s.startDateObj || !isSameDay(s.startDateObj, selectedDate)) return false;
        if (selectedType !== 'all' && s.type !== selectedType) return false;
        if (term !== '') {
          const titleMatch = s.title.toLowerCase().includes(term);
          const profMatch = getProfessorName(s).toLowerCase().includes(term);
          const locMatch = getLocationName(s).toLowerCase().includes(term);
          return titleMatch || profMatch || locMatch;
        }
        return true;
      })
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [activeSessions, selectedDate, selectedType, searchTerm]);

  const monthYearStr = selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const dailyDateStr = selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDay = getFirstDayOfMonth(currentYear, currentMonth);
  const daysInPrevMonth = getDaysInMonth(currentYear, currentMonth - 1);

  const monthCells = useMemo(() => {
    const cells = [];
    for (let i = 0; i < firstDay; i++) {
      const day = daysInPrevMonth - firstDay + i + 1;
      cells.push({ day, isCurrentMonth: false, date: new Date(currentYear, currentMonth - 1, day) });
    }
    for (let i = 1; i <= daysInMonth; i++) {
      cells.push({ day: i, isCurrentMonth: true, date: new Date(currentYear, currentMonth, i) });
    }
    const totalCells = Math.ceil(cells.length / 7) * 7;
    const remaining = totalCells - cells.length;
    for (let i = 1; i <= remaining; i++) {
      cells.push({ day: i, isCurrentMonth: false, date: new Date(currentYear, currentMonth + 1, i) });
    }
    return cells;
  }, [currentYear, currentMonth, daysInPrevMonth, daysInMonth, firstDay]);

  const sessionsByDate = useMemo(() => {
    const map = new Map<string, Set<SessionType>>();
    activeSessions.forEach((s) => {
      if (s.startDateObj) {
        const key = `${s.startDateObj.getFullYear()}-${s.startDateObj.getMonth()}-${s.startDateObj.getDate()}`;
        if (!map.has(key)) {
          map.set(key, new Set());
        }
        map.get(key)!.add(s.type);
      }
    });
    return map;
  }, [activeSessions]);

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-4 py-4 pb-24">
      {/* View Toggle */}
      <div className="flex justify-center mb-6">
        <div className="flex p-1 bg-[var(--bg-card)] rounded-full border border-[var(--bg-glass-border)]" role="tablist">
          <button
            role="tab"
            aria-selected={viewMode === 'daily'}
            onClick={() => setViewMode('daily')}
            className={`flex items-center px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
              viewMode === 'daily'
                ? 'bg-sky-aqua-500 text-black'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <CalendarDays className="w-4 h-4 mr-2" />
            Daily
          </button>
          <button
            role="tab"
            aria-selected={viewMode === 'monthly'}
            onClick={() => setViewMode('monthly')}
            className={`flex items-center px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
              viewMode === 'monthly'
                ? 'bg-sky-aqua-500 text-black'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Calendar className="w-4 h-4 mr-2" />
            Monthly
          </button>
        </div>
      </div>

      {/* Date Navigation Bar */}
      <div className="flex items-center justify-between mb-6">
        <button 
          onClick={handlePrev}
          aria-label="Previous"
          className="p-2 rounded-full glass-card hover:bg-[var(--bg-card-hover)] transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-[var(--text-primary)]" />
        </button>
        
        <div className="flex flex-col items-center">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            {viewMode === 'daily' ? dailyDateStr : monthYearStr}
          </h2>
          <button 
            onClick={setTodayDate}
            className="mt-1 px-3 py-0.5 rounded-full text-xs font-semibold bg-[var(--bg-card)] border border-[var(--bg-glass-border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-sky-aqua-500/50 transition-colors"
          >
            Today
          </button>
        </div>
        
        <button 
          onClick={handleNext}
          aria-label="Next"
          className="p-2 rounded-full glass-card hover:bg-[var(--bg-card-hover)] transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-[var(--text-primary)]" />
        </button>
      </div>

      {/* Daily View Controls */}
      {viewMode === 'daily' && (
        <div className="mb-6 space-y-3 animate-fadeIn">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input
              type="text"
              aria-label="Search sessions"
              placeholder="Search sessions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[var(--bg-card)] border border-[var(--bg-glass-border)] rounded-xl py-2 pl-9 pr-4 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-sky-aqua-500/50 transition-colors"
            />
          </div>
          
          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setSelectedType('all')}
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider transition-colors border border-[var(--bg-glass-border)] ${
                selectedType === 'all'
                  ? 'bg-sky-aqua-500 text-black border-sky-aqua-500'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)]'
              }`}
            >
              All
            </button>
            {(['lecture', 'td', 'tp', 'exam'] as SessionType[]).map((type) => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider transition-colors ${
                  selectedType === type
                    ? `${getPillClass(type)}`
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--bg-glass-border)] hover:bg-[var(--bg-card-hover)]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="animate-fadeIn">
        {viewMode === 'daily' ? (
          <div className="space-y-2">
            {dailySessions.length > 0 ? (
              dailySessions.map((session) => (
                <SessionCard
                  key={session.id}
                  session={session}
                  onSelectSession={onSelectSession}
                  getPillClass={getPillClass}
                  getGlowClass={getGlowClass}
                />
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                <CalendarOff className="w-12 h-12 text-[var(--text-muted)] mb-3 opacity-50" />
                <p className="text-[var(--text-muted)] text-sm">No sessions scheduled for this day</p>
              </div>
            )}
          </div>
        ) : (
          <MonthGrid
            weekdays={WEEKDAYS}
            monthCells={monthCells}
            sessionsByDate={sessionsByDate}
            selectedDate={selectedDate}
            setSelectedDate={setSelectedDate}
            setViewMode={setViewMode}
            getTypeDotClass={getTypeDotClass}
            isSameDay={isSameDay}
          />
        )}
      </div>
    </div>
  );
}
