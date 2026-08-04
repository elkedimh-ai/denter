import { Home, Calendar, Users } from 'lucide-react';
import { NavTab } from '../types/schedule';

export interface FloatingNavProps {
  activeTab: NavTab;
  onChangeTab: (tab: NavTab) => void;
  onOpenGroupSelector: () => void;
  onOpenSchedule: () => void;
}

export default function FloatingNav({ activeTab, onChangeTab, onOpenGroupSelector, onOpenSchedule }: FloatingNavProps) {
  return (
    <div className="fixed bottom-3 sm:bottom-5 left-1/2 -translate-x-1/2 z-40 px-2 py-1 glass-pill rounded-full border border-[var(--bg-glass-border)] shadow-2xl flex items-center gap-1 animate-fadeIn">
      
      {/* Overview Button */}
      <button
        onClick={() => onChangeTab('overview')}
        className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold font-mono transition-colors duration-200 min-h-[38px] ${
          activeTab === 'overview'
            ? 'bg-amber-500 text-black font-extrabold shadow-lg shadow-amber-500/20 scale-102'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)]'
        }`}
      >
        <Home className="w-3.5 h-3.5" />
        <span>Overview</span>
      </button>

      {/* Full Schedule Drawer Button */}
      <button
        onClick={onOpenSchedule}
        className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors duration-200 min-h-[38px]"
      >
        <Calendar className="w-3.5 h-3.5 text-teal-400" />
        <span>Schedule</span>
      </button>

      {/* Groups Button */}
      <button
        onClick={onOpenGroupSelector}
        className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)] transition-colors duration-200 min-h-[38px]"
      >
        <Users className="w-3.5 h-3.5 text-indigo-400" />
        <span>Groups</span>
      </button>

    </div>
  );
}
