import { memo } from 'react';
import { Sun, Moon, ChevronDown, Bell } from 'lucide-react';
import { Group, Theme } from '../types/schedule';

export interface HeaderProps {
  activeGroup: Group;
  onOpenGroupSelector: () => void;
  theme: Theme;
  onToggleTheme: () => void;
  notificationCount: number;
  showNotifications: boolean;
  onToggleNotifications: () => void;
}

function Header({
  activeGroup,
  onOpenGroupSelector,
  theme,
  onToggleTheme,
  notificationCount,
  onToggleNotifications,
  showNotifications
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full px-3.5 py-1.5 sm:px-6 glass-pill backdrop-blur-md transition-colors duration-300 border-b border-[var(--bg-glass-border)]">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        
        {/* Clean Wordmark */}
        <button 
          type="button"
          className="cursor-pointer py-1 group text-left border-none bg-transparent p-0 focus:outline-none" 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          title="Scroll to top"
          aria-label="Scroll to top"
        >
          <span className="font-extrabold text-base sm:text-lg tracking-tight text-[var(--text-primary)] group-hover:text-amber-500 transition-colors">
            Denter
          </span>
        </button>

        {/* Compact Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          
          {/* Active Group Pill */}
          <button
            onClick={onOpenGroupSelector}
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-[var(--bg-card)] border border-[var(--bg-glass-border)] hover:border-amber-500/40 text-[var(--text-primary)] transition-colors duration-200 active:scale-95 min-h-[34px]"
            title="Click to switch group"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-amber-adaptive font-extrabold">{activeGroup ? activeGroup.name : 'Group'}</span>
            <ChevronDown className="w-3 h-3 text-[var(--text-muted)]" />
          </button>

          {/* Notification Bell Icon */}
          <button
            onClick={onToggleNotifications}
            className={`relative w-8 h-8 rounded-full border flex items-center justify-center transition-colors duration-200 active:scale-95 ${
              showNotifications 
                ? 'bg-amber-500/15 border-amber-500/40 text-amber-adaptive' 
                : 'bg-[var(--bg-card)] border-[var(--bg-glass-border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
            aria-label="Toggle notifications"
          >
            <Bell className="w-3.5 h-3.5" />
            {notificationCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-amber-500 text-black font-extrabold text-[9px] rounded-full flex items-center justify-center shadow-md animate-pulse">
                {notificationCount}
              </span>
            )}
          </button>

          {/* Dark / Light Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className="w-8 h-8 rounded-full bg-[var(--bg-card)] border border-[var(--bg-glass-border)] text-[var(--text-secondary)] hover:text-amber-500 hover:border-amber-500/30 flex items-center justify-center transition-colors duration-200 active:scale-95"
            aria-label="Toggle dark/light mode"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
          >
            {theme === 'dark' ? (
              <Sun className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-indigo-600" />
            )}
          </button>

        </div>
      </div>
    </header>
  );
}

export default memo(Header);
