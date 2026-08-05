import { useState, useEffect, useCallback, useMemo } from 'react';
import Header from './components/Header';
import NotificationBanner from './components/NotificationBanner';
import HeroSession from './components/HeroSession';
import MixedCarousel from './components/MixedCarousel';
import GroupSelectorModal from './components/GroupSelectorModal';
import SessionDetailModal from './components/SessionDetailModal';
import FullScheduleDrawer from './components/FullScheduleDrawer';
import FloatingNav from './components/FloatingNav';

import { useDataService } from './admin/hooks/useDataService';
import { MOCK_GROUPS, sortSessionsByGroupPriority } from './data/mockSchedule';
import { Group, Session, Theme, NavTab } from './types/schedule';

export default function App() {
  const { sessions, notifications: dataNotifications, groups } = useDataService();

  // 1. Group Persistence
  const [activeGroup, setActiveGroup] = useState<Group>(() => {
    const saved = localStorage.getItem('denter_active_group:v1') || localStorage.getItem('denter_active_group');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Group;
        if (parsed.id === 'group-promo') {
          return { id: 'all-groups', name: 'Whole Promotion (All Groups)' };
        }
        return parsed;
      } catch (e) {
        console.error(e);
      }
    }
    return MOCK_GROUPS[0] || { id: 'group-a', name: 'Group A' };
  });

  // 2. Theme State
  const [theme, setTheme] = useState<Theme>(() => {
    return (localStorage.getItem('denter_theme') as Theme) || 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('denter_theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  // 3. Notifications State
  const [dismissedNotifIds, setDismissedNotifIds] = useState<string[]>([]);
  const [showNotifications, setShowNotifications] = useState<boolean>(true);

  const activeNotifications = useMemo(() => {
    return dataNotifications
      .filter((n) => n.isActive !== false)
      .filter((n) => !dismissedNotifIds.includes(n.id));
  }, [dataNotifications, dismissedNotifIds]);

  const handleDismissNotification = useCallback((id: string) => {
    setDismissedNotifIds((prev) => [...prev, id]);
  }, []);

  const handleToggleNotifications = useCallback(() => {
    setShowNotifications((prev) => !prev);
  }, []);

  // 4. Group Selector Modal State
  const [isGroupModalOpen, setIsGroupModalOpen] = useState<boolean>(false);

  const handleOpenGroupSelector = useCallback(() => {
    setIsGroupModalOpen(true);
  }, []);

  const handleCloseGroupSelector = useCallback(() => {
    setIsGroupModalOpen(false);
  }, []);

  const handleSelectGroup = useCallback((group: Group) => {
    setActiveGroup(group);
    localStorage.setItem('denter_active_group:v1', JSON.stringify(group));
  }, []);

  // 5. Session Detail Modal State
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);

  const handleSelectSession = useCallback((sess: Session) => {
    setSelectedSession(sess);
  }, []);

  const handleCloseSessionDetail = useCallback(() => {
    setSelectedSession(null);
  }, []);

  // 6. Schedule Drawer State
  const [isScheduleDrawerOpen, setIsScheduleDrawerOpen] = useState<boolean>(false);
  const [activeNavTab, setActiveNavTab] = useState<NavTab>('overview');

  const handleOpenSchedule = useCallback(() => {
    setIsScheduleDrawerOpen(true);
  }, []);

  const handleCloseSchedule = useCallback(() => {
    setIsScheduleDrawerOpen(false);
  }, []);

  const handleChangeNavTab = useCallback((tab: NavTab) => {
    setActiveNavTab(tab);
    if (tab === 'overview') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Memoize group filter & priority sorting to avoid re-computations on every tick
  const prioritizedSessions = useMemo(() => {
    const isAllGroups = activeGroup.id === 'all-groups' || activeGroup.id === 'group-promo';
    const relevant = sessions.filter((sess) => {
      if (isAllGroups) return true;
      return (
        sess.groups.includes(activeGroup.id) ||
        sess.groups.includes('group-promo') ||
        sess.groups.length >= 4
      );
    });
    return sortSessionsByGroupPriority(relevant, activeGroup.id);
  }, [sessions, activeGroup]);

  // Memoize hero session reference
  const heroSession = useMemo(() => {
    return prioritizedSessions[0] || null;
  }, [prioritizedSessions]);


  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] pb-24 font-sans selection:bg-amber-500 selection:text-black transition-colors duration-300">
      
      {/* Header Bar */}
      <Header
        activeGroup={activeGroup}
        onOpenGroupSelector={handleOpenGroupSelector}
        theme={theme}
        onToggleTheme={toggleTheme}
        notificationCount={activeNotifications.length}
        showNotifications={showNotifications}
        onToggleNotifications={handleToggleNotifications}
      />

      {/* Main Content Area */}
      <main className="animate-fadeIn">
        
        {/* Notification Banner */}
        {showNotifications && (
          <NotificationBanner
            notifications={activeNotifications}
            onDismiss={handleDismissNotification}
          />
        )}

        {/* Hero Session (Prioritized for Active Group) */}
        <HeroSession
          session={heroSession}
          onSelectSession={handleSelectSession}
        />

        {/* Mixed Carousel Stream */}
        <MixedCarousel
          sessions={prioritizedSessions}
          activeGroup={activeGroup}
          onSelectSession={handleSelectSession}
        />

      </main>

      {/* Modals & Drawers */}
      <GroupSelectorModal
        isOpen={isGroupModalOpen}
        onClose={handleCloseGroupSelector}
        currentGroup={activeGroup}
        onSelectGroup={handleSelectGroup}
        groups={groups}
      />

      <SessionDetailModal
        session={selectedSession}
        onClose={handleCloseSessionDetail}
      />

      <FullScheduleDrawer
        isOpen={isScheduleDrawerOpen}
        onClose={handleCloseSchedule}
        sessions={prioritizedSessions}
        onSelectSession={handleSelectSession}
      />

      {/* Floating Navigation Bar */}
      <FloatingNav
        activeTab={activeNavTab}
        onChangeTab={handleChangeNavTab}
        onOpenGroupSelector={handleOpenGroupSelector}
        onOpenSchedule={handleOpenSchedule}
      />

      {/* Footer */}
      <footer className="w-full max-w-6xl mx-auto px-4 py-8 mt-8 border-t border-[var(--bg-glass-border)] text-center text-xs text-[var(--text-muted)]">
        <p className="font-mono">
          Denter • Dental School Promotion Hub
        </p>
        <p className="mt-1">
          Public student interface — automatic group schedule orchestration
        </p>
      </footer>

    </div>
  );
}
