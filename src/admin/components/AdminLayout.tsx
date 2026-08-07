import React, { useState, useEffect } from 'react';
import { Calendar, Bell, Users, GraduationCap, MapPin, Sun, Moon, LogOut, Menu, X, ArrowLeft } from 'lucide-react';
import { AdminSection, Theme } from '../../types/schedule';

interface AdminLayoutProps {
  activeSection: AdminSection;
  onChangeSection: (section: AdminSection) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: AdminSection; label: string; icon: React.ReactNode }[] = [
  { id: 'sessions', label: 'Sessions', icon: <Calendar className="w-5 h-5" /> },
  { id: 'notifications', label: 'Notifications', icon: <Bell className="w-5 h-5" /> },
  { id: 'groups', label: 'Groups', icon: <Users className="w-5 h-5" /> },
  { id: 'professors', label: 'Professors', icon: <GraduationCap className="w-5 h-5" /> },
  { id: 'locations', label: 'Locations', icon: <MapPin className="w-5 h-5" /> },
];

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  activeSection,
  onChangeSection,
  onLogout,
  children
}) => {
  const [theme, setTheme] = useState<Theme>('dark');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(false);

  useEffect(() => {
    // Check initial theme
    const root = document.documentElement;
    const currentTheme = root.getAttribute('data-theme') as Theme || 'dark';
    setTheme(currentTheme);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
  };

  const navItems = NAV_ITEMS;

  const handleNavClick = (section: AdminSection) => {
    onChangeSection(section);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="flex h-screen bg-[var(--bg-primary)] overflow-hidden text-[var(--text-primary)]">
      
      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <button 
          type="button"
          aria-label="Close mobile menu overlay"
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden w-full h-full border-none p-0 cursor-default"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`
          fixed md:static inset-y-0 left-0 z-50 flex flex-col
          bg-[var(--bg-secondary)] border-r border-[var(--bg-glass-border)]
          transition-all duration-200 ease-in-out
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          ${isDesktopCollapsed ? 'md:w-16' : 'w-[280px] md:w-[220px]'}
        `}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-[var(--bg-glass-border)] shrink-0">
          {(!isDesktopCollapsed || isMobileMenuOpen) && (
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight">Denter</span>
              <span className="text-[10px] font-bold text-sky-aqua-400 uppercase tracking-wider font-mono bg-sky-aqua-500/10 px-1.5 py-0.5 rounded-sm">
                Admin
              </span>
            </div>
          )}
          
          <button 
            aria-label="Close mobile menu"
            className="md:hidden p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors rounded-lg hover:bg-[var(--bg-card-hover)]"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group
                  ${isActive 
                    ? 'bg-[var(--bg-card)] text-sky-aqua-400 shadow-sm border-l-2 border-sky-aqua-500' 
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] border-l-2 border-transparent'}
                  ${isDesktopCollapsed && !isMobileMenuOpen ? 'justify-center px-0' : ''}
                `}
                title={isDesktopCollapsed && !isMobileMenuOpen ? item.label : undefined}
              >
                <span className={`${isActive ? 'text-sky-aqua-400' : 'text-[var(--text-muted)] group-hover:text-[var(--text-secondary)]'}`}>
                  {item.icon}
                </span>
                {(!isDesktopCollapsed || isMobileMenuOpen) && (
                  <span className="font-medium text-sm">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[var(--bg-glass-border)] shrink-0 space-y-2">
          {(!isDesktopCollapsed || isMobileMenuOpen) && (
            <a 
              href="#/" 
              className="flex items-center gap-2 text-sm text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors px-2 py-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Site</span>
            </a>
          )}
          
          <button
            aria-label="Toggle sidebar collapse"
            onClick={() => setIsDesktopCollapsed(!isDesktopCollapsed)}
            className="hidden md:flex w-full items-center justify-center py-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors rounded-lg hover:bg-[var(--bg-card-hover)]"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top bar */}
        <header className="h-16 flex items-center justify-between px-4 md:px-6 border-b border-[var(--bg-glass-border)] bg-[var(--bg-primary)] shrink-0 z-30 sticky top-0">
          <div className="flex items-center gap-3">
            <button
              aria-label="Open mobile menu"
              className="md:hidden p-2 -ml-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors rounded-lg hover:bg-[var(--bg-card-hover)]"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-semibold capitalize hidden sm:block">
              {activeSection}
            </h1>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={toggleTheme}
              className="glass-pill p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={onLogout}
              aria-label="Log out"
              className="glass-pill p-2 sm:px-3 sm:py-2 flex items-center gap-2 text-[var(--text-secondary)] hover:text-red-400 hover:bg-red-400/10 transition-colors border-[var(--bg-glass-border)] hover:border-red-400/20"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline text-sm font-medium">Logout</span>
            </button>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
