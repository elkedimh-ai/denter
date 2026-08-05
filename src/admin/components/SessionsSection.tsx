import React, { useState, useMemo } from 'react';
import { 
  Calendar, Plus, Search, Edit2, Trash2, 
  Clock, MapPin, User, ChevronDown, ChevronUp
} from 'lucide-react';
import { Session, SessionType, Professor, LocationItem } from '../../types/schedule';
import { SessionFormModal } from './SessionFormModal';

interface SessionsSectionProps {
  sessions: Session[];
  groups: { id: string; name: string; year: string }[];
  professors: Professor[];
  locations?: LocationItem[];
  onCreateSession: (data: Omit<Session, 'id'>) => Promise<void>;
  onUpdateSession: (id: string, data: Partial<Session>) => Promise<void>;
  onDeleteSession: (id: string) => Promise<void>;
  onCreateProfessor?: (data: Omit<Professor, 'id'>) => Promise<Professor | void>;
  onCreateLocation?: (data: Omit<LocationItem, 'id'>) => Promise<LocationItem | void>;
}

type SortField = 'title' | 'startTime' | 'type';
type SortOrder = 'asc' | 'desc';

const EMPTY_LOCATIONS: LocationItem[] = [];

export const SessionsSection: React.FC<SessionsSectionProps> = ({
  sessions,
  groups,
  professors,
  locations = EMPTY_LOCATIONS,
  onCreateSession,
  onUpdateSession,
  onDeleteSession,
  onCreateProfessor,
  onCreateLocation,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<Session | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<SessionType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'upcoming' | 'ongoing' | 'completed'>('all');
  
  const [sortField, setSortField] = useState<SortField>('startTime');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  const getProfessorName = (session: Session) => {
    return professors.find(p => p.id === session.professorId)?.name || session.professor || 'TBD';
  };

  const getLocationName = (session: Session) => {
    return locations.find(l => l.id === session.locationId)?.name || session.location || 'TBD';
  };

  const filteredAndSortedSessions = useMemo(() => {
    let result = [...sessions];

    // Filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(s => {
        const profName = professors.find(p => p.id === s.professorId)?.name || s.professor || 'TBD';
        const locName = locations.find(l => l.id === s.locationId)?.name || s.location || 'TBD';
        return (
          s.title.toLowerCase().includes(q) ||
          profName.toLowerCase().includes(q) ||
          locName.toLowerCase().includes(q) ||
          s.code.toLowerCase().includes(q)
        );
      });
    }

    if (typeFilter !== 'all') {
      result = result.filter(s => s.type === typeFilter);
    }

    if (statusFilter !== 'all') {
      result = result.filter(s => s.status === statusFilter);
    }

    // Sort
    result.sort((a, b) => {
      let comparison = 0;
      if (sortField === 'title') {
        comparison = a.title.localeCompare(b.title);
      } else if (sortField === 'startTime') {
        // Simple string comparison for sorting by time/day
        const timeA = `${a.dayLabel} ${a.startTime}`;
        const timeB = `${b.dayLabel} ${b.startTime}`;
        comparison = timeA.localeCompare(timeB);
      } else if (sortField === 'type') {
        comparison = a.type.localeCompare(b.type);
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [sessions, searchQuery, typeFilter, statusFilter, sortField, sortOrder, professors, locations]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const handleEdit = (session: Session) => {
    setEditingSession(session);
    setIsModalOpen(true);
  };

  const handleCreate = () => {
    setEditingSession(null);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    await onDeleteSession(id);
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <div className="w-4 h-4 opacity-0" />;
    return sortOrder === 'asc' ? <ChevronUp size={16} /> : <ChevronDown size={16} />;
  };

  const groupMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const g of groups) {
      map[g.id] = g.name;
    }
    return map;
  }, [groups]);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-[var(--bg-glass)] border border-[var(--bg-glass-border)] rounded-xl text-amber-500">
            <Calendar size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)] font-sans">Sessions</h1>
            <p className="text-sm text-[var(--text-secondary)]">{sessions.length} total sessions</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleCreate}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-amber-500 text-black font-semibold rounded-xl hover:bg-amber-400 transition-colors active:scale-95 shadow-lg shadow-amber-500/20"
        >
          <Plus size={20} />
          <span>New Session</span>
        </button>
      </div>

      {/* Filters */}
      <div className="glass-card p-4 rounded-2xl flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
        <div className="relative w-full lg:w-96">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            aria-label="Search sessions"
            placeholder="Search title, professor, location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[var(--bg-primary)] border border-[var(--bg-glass-border)] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-amber-500 transition-colors"
          />
        </div>
        
        <div className="flex flex-wrap gap-2 lg:gap-4 items-center">
          <div className="flex bg-[var(--bg-primary)] border border-[var(--bg-glass-border)] rounded-xl p-1">
            <select 
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="bg-transparent text-sm text-[var(--text-primary)] px-3 py-1.5 focus:outline-none appearance-none cursor-pointer pr-8 relative"
              style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'16\' height=\'16\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'currentColor\' stroke-width=\'2\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpolyline points=\'6 9 12 15 18 9\'%3E%3C/polyline%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center' }}
            >
              <option value="all">All Status</option>
              <option value="upcoming">Upcoming</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="h-6 w-px bg-[var(--bg-glass-border)] hidden sm:block" />

          <div className="flex flex-wrap gap-1">
            {(['all', 'lecture', 'td', 'tp', 'exam'] as const).map((type) => {
              const getPillCls = (t: string) => {
                if (t === 'lecture') return 'pill-lecture';
                if (t === 'td') return 'pill-td';
                if (t === 'tp') return 'pill-tp';
                if (t === 'exam') return 'pill-exam';
                return '';
              };
              const isActive = typeFilter === type;
              const activeClass = type === 'all' ? 'bg-amber-500/20 text-amber-500' : getPillCls(type);
              return (
                <button
                  key={type}
                  onClick={() => setTypeFilter(type)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors
                    ${isActive ? activeClass : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card)]'}`}
                >
                  {type}
                </button>
              );
            })}
          </div>

        </div>
      </div>

      {/* Content */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          {/* Desktop Table */}
          <table className="w-full text-left border-collapse hidden md:table">
            <thead>
              <tr className="border-b border-[var(--bg-glass-border)] bg-[var(--bg-card)]">
                <th 
                  role="button"
                  tabIndex={0}
                  aria-label="Sort by Type"
                  className="px-6 py-4 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider cursor-pointer hover:text-[var(--text-primary)] transition-colors group"
                  onClick={() => handleSort('type')}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleSort('type'); } }}
                >
                  <div className="flex items-center gap-1">Type {getSortIcon('type')}</div>
                </th>
                <th 
                  role="button"
                  tabIndex={0}
                  aria-label="Sort by Session Title"
                  className="px-6 py-4 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider cursor-pointer hover:text-[var(--text-primary)] transition-colors group"
                  onClick={() => handleSort('title')}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleSort('title'); } }}
                >
                  <div className="flex items-center gap-1">Session {getSortIcon('title')}</div>
                </th>
                <th 
                  role="button"
                  tabIndex={0}
                  aria-label="Sort by Start Time"
                  className="px-6 py-4 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider cursor-pointer hover:text-[var(--text-primary)] transition-colors group"
                  onClick={() => handleSort('startTime')}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleSort('startTime'); } }}
                >
                  <div className="flex items-center gap-1">Day & Time {getSortIcon('startTime')}</div>
                </th>
                <th className="px-6 py-4 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Location / Prof</th>
                <th className="px-6 py-4 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider">Groups</th>
                <th className="px-6 py-4 text-xs font-semibold text-[var(--text-muted)] uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--bg-glass-border)]">
              {filteredAndSortedSessions.length > 0 ? (
                filteredAndSortedSessions.map((session) => (
                  <tr key={session.id} className="hover:bg-[var(--bg-card-hover)] transition-colors group">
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
                          onClick={() => handleEdit(session)}
                          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2.5 text-[var(--text-muted)] hover:text-amber-500 hover:bg-amber-500/10 rounded-lg transition-colors"
                          title="Edit Session"
                          aria-label="Edit session"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(session.id)}
                          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2.5 text-[var(--text-muted)] hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                          title="Delete Session"
                          aria-label="Delete session"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-[var(--text-muted)]">
                    <div className="flex flex-col items-center gap-2">
                      <Calendar size={32} className="opacity-20 mx-auto" />
                      <p>No sessions found matching your filters.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Mobile Cards */}
          <div className="md:hidden divide-y divide-[var(--bg-glass-border)]">
            {filteredAndSortedSessions.length > 0 ? (
              filteredAndSortedSessions.map((session) => (
                <div key={session.id} className="p-4 space-y-3">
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
                        onClick={() => handleEdit(session)}
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2.5 text-[var(--text-muted)] hover:text-amber-500 bg-[var(--bg-primary)] rounded-lg transition-colors"
                        aria-label="Edit session"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDelete(session.id)}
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
              ))
            ) : (
              <div className="px-4 py-12 text-center text-[var(--text-muted)] text-sm">
                No sessions found matching your filters.
              </div>
            )}
          </div>
        </div>
      </div>

      <SessionFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={editingSession 
          ? (data) => onUpdateSession(editingSession.id, data)
          : onCreateSession
        }
        editingSession={editingSession}
        groups={groups}
        professors={professors}
        locations={locations}
        onCreateProfessor={onCreateProfessor}
        onCreateLocation={onCreateLocation}
      />
    </div>
  );
};
