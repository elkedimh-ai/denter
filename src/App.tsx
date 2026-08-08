import { useState, useEffect, useCallback, useMemo } from 'react';
import Header from './components/Header';
import NotificationBanner from './components/NotificationBanner';
import HeroSession from './components/HeroSession';
import MixedCarousel from './components/MixedCarousel';
import GroupSelectorModal from './components/GroupSelectorModal';
import SessionDetailModal from './components/SessionDetailModal';
import ScheduleCalendar from './components/ScheduleCalendar';
import FloatingNav from './components/FloatingNav';

import { api } from './services/api';
import { useRealtimeNotifications } from './hooks/useRealtimeNotifications';
import { sortSessionsByGroupPriority, getRelativeTimeString } from './data/mockSchedule';
import { Group, Session, NotificationItem, Theme, NavTab } from './types/schedule';
import type { RpcScheduleStreamItem } from './types/supabase';

function rpcItemToSession(item: RpcScheduleStreamItem): Session {
  const startDate = item.start_time ? new Date(item.start_time) : undefined;
  const endDate = item.end_time ? new Date(item.end_time) : undefined;

  const formatTimeStr = (d?: Date) => {
    if (!d || isNaN(d.getTime())) return '';
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  };

  const typeLabels: Record<string, string> = {
    tp: 'TP (Travaux Pratiques)',
    td: 'TD (Travaux Dirigés)',
    lecture: 'Cours / Amphi',
    exam: 'Contrôle / Partiel',
  };

  let dayLabel = 'Today';
  if (startDate && !isNaN(startDate.getTime())) {
    const today = new Date();
    if (startDate.toDateString() !== today.toDateString()) {
      dayLabel = startDate.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
    }
  }

  return {
    id: item.id,
    code: item.code || `SES-${item.id}`,
    title: item.title,
    type: item.type,
    typeLabel: typeLabels[item.type] || item.type,
    groups: item.groups || [],
    startTime: formatTimeStr(startDate),
    endTime: formatTimeStr(endDate),
    startDateObj: startDate,
    dayLabel,
    locationId: item.location_id || '',
    professorId: item.professor_id || '',
    location: item.location_name || undefined,
    professor: item.professor_name || undefined,
    description: item.description || '',
    materialsNeeded: item.materials_needed || undefined,
    status: item.status,
  };
}

function rawToNotificationItem(item: any): NotificationItem {
  return {
    id: item.id,
    type: item.type || 'info',
    badge: item.badge || 'ANNOUNCEMENT',
    title: item.title || '',
    time: getRelativeTimeString(item.created_at || item.createdAt, item.time),
    details: item.details || '',
    isImportant: item.is_important ?? item.isImportant ?? false,
    isActive: item.is_active ?? item.isActive ?? true,
    createdAt: item.created_at || item.createdAt,
  };
}

export default function App() {
  // 1. Group Persistence & Entities
  const [activeGroup, setActiveGroup] = useState<Group>(() => {
    const saved = localStorage.getItem('denter_active_group:v1') || localStorage.getItem('denter_active_group');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Group;
        if (parsed.id === 'all-groups' || parsed.id === 'group-promo' || (parsed.name && parsed.name.includes('Whole Promotion'))) {
          return { id: 'all-groups', name: 'All Groups' };
        }
        return parsed;
      } catch (e) {
        console.error(e);
      }
    }
    return { id: 'all-groups', name: 'All Groups' };
  });

  const [groups, setGroups] = useState<Group[]>([]);

  useEffect(() => {
    const handleGroupsData = (data: any[] | null) => {
      if (data && data.length > 0) {
        const fetchedGroups = data.map((g: any) => {
          const rawName = g.name || g.code;
          const name = (g.id === 'all-groups' || g.id === 'group-promo' || rawName.includes('Whole Promotion'))
            ? 'All Groups'
            : rawName;
          return { id: g.code || g.id, name };
        });
        setGroups(fetchedGroups);

        setActiveGroup((prev) => {
          if (prev.id !== 'all-groups' && !fetchedGroups.some((g: Group) => g.id === prev.id)) {
            const resetGroup = { id: 'all-groups', name: 'All Groups' };
            localStorage.setItem('denter_active_group:v1', JSON.stringify(resetGroup));
            localStorage.setItem('denter_active_group', JSON.stringify(resetGroup));
            return resetGroup;
          }
          return prev;
        });
      } else {
        setGroups([]);
      }
    };

    api.fetchGroupsCached({
      onRevalidate: (freshData) => {
        handleGroupsData(freshData);
      },
    }).then(({ data }) => {
      handleGroupsData(data);
    });
  }, []);

  // 2. Schedule Stream (1-Week Rolling Window for Main Tab)
  const [sessions, setSessions] = useState<Session[]>([]);

  const loadSchedule = useCallback(async (groupCode?: string) => {
    const { data } = await api.fetchScheduleStreamWeekCached(groupCode, {
      onRevalidate: (freshData) => {
        if (freshData) {
          setSessions(freshData.map(rpcItemToSession));
        }
      },
    });
    if (data) {
      setSessions(data.map(rpcItemToSession));
    }
  }, []);

  useEffect(() => {
    const code = activeGroup.id === 'all-groups' ? undefined : activeGroup.id;
    loadSchedule(code);
  }, [activeGroup, loadSchedule]);

  // 3. Notifications Stream & Realtime Hook Integration
  const [dataNotifications, setDataNotifications] = useState<NotificationItem[]>([]);
  const [dismissedNotifIds, setDismissedNotifIds] = useState<string[]>([]);
  const [showNotifications, setShowNotifications] = useState<boolean>(true);

  const loadNotifications = useCallback(async () => {
    const { data } = await api.fetchNotificationsCached({
      onRevalidate: (freshData) => {
        if (freshData) {
          setDataNotifications(freshData.map(rawToNotificationItem));
        }
      },
    });
    if (data) {
      setDataNotifications(data.map(rawToNotificationItem));
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useRealtimeNotifications(loadNotifications);

  // 4. Theme State
  const [theme] = useState<Theme>(() => {
    return (localStorage.getItem('denter_theme') as Theme) || 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('denter_theme', theme);
  }, [theme]);

  const activeNotifications = useMemo(() => {
    const dismissedSet = new Set(dismissedNotifIds);
    return dataNotifications.filter(
      (n) => n.isActive !== false && !dismissedSet.has(n.id)
    );
  }, [dataNotifications, dismissedNotifIds]);

  const handleDismissNotification = useCallback((id: string) => {
    setDismissedNotifIds((prev) => [...prev, id]);
  }, []);

  const handleToggleNotifications = useCallback(() => {
    setShowNotifications((prev) => !prev);
  }, []);

  // 5. Group Selector Modal State
  const [isGroupModalOpen, setIsGroupModalOpen] = useState<boolean>(false);

  const handleOpenGroupSelector = useCallback(() => {
    setIsGroupModalOpen(true);
  }, []);

  const handleCloseGroupSelector = useCallback(() => {
    setIsGroupModalOpen(false);
  }, []);

  const handleSelectGroup = useCallback((group: Group) => {
    const sanitizedGroup = (group.id === 'all-groups' || group.id === 'group-promo' || (group.name && group.name.includes('Whole Promotion')))
      ? { id: 'all-groups', name: 'All Groups' }
      : group;
    setActiveGroup(sanitizedGroup);
    localStorage.setItem('denter_active_group:v1', JSON.stringify(sanitizedGroup));
    localStorage.setItem('denter_active_group', JSON.stringify(sanitizedGroup));
  }, []);

  // 6. Session Detail Modal State
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);

  const handleSelectSession = useCallback((sess: Session) => {
    setSelectedSession(sess);
  }, []);

  const handleCloseSessionDetail = useCallback(() => {
    setSelectedSession(null);
  }, []);

  // 7. Navigation State
  const [activeNavTab, setActiveNavTab] = useState<NavTab>('overview');

  const handleChangeNavTab = useCallback((tab: NavTab) => {
    setActiveNavTab(tab);
    if (tab === 'overview') window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Memoize group filter & priority sorting to avoid re-computations on every tick
  const prioritizedSessions = useMemo(() => {
    const isAllGroups = activeGroup.id === 'all-groups' || activeGroup.id === 'group-promo';
    const totalGroupsCount = groups.length > 0 ? groups.length : 4;
    const relevant = sessions.filter((sess) => {
      if (isAllGroups) return true;
      return (
        !sess.groups ||
        sess.groups.length === 0 ||
        sess.groups.includes(activeGroup.id) ||
        sess.groups.includes('group-promo') ||
        sess.groups.includes('all-groups') ||
        sess.groups.length >= totalGroupsCount
      );
    });
    return sortSessionsByGroupPriority(relevant, activeGroup.id, totalGroupsCount);
  }, [sessions, activeGroup, groups]);

  // Memoize hero session reference
  const heroSession = useMemo(() => {
    return prioritizedSessions[0] || null;
  }, [prioritizedSessions]);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] pb-28 sm:pb-24 font-sans selection:bg-sky-aqua-500 selection:text-black transition-colors duration-300">
      
      {/* Header Bar */}
      <Header
        activeGroup={activeGroup}
        onOpenGroupSelector={handleOpenGroupSelector}
        notificationCount={activeNotifications.length}
        showNotifications={showNotifications}
        onToggleNotifications={handleToggleNotifications}
      />

      {/* Main Content Area */}
      <main className="animate-fadeIn">
        
        {/* Overview Tab */}
        {activeNavTab === 'overview' && (
          <div className="space-y-4 sm:space-y-6">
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
          </div>
        )}

        {/* Schedule Calendar Tab */}
        {activeNavTab === 'schedule' && (
          <ScheduleCalendar
            sessions={prioritizedSessions}
            activeGroupCode={activeGroup.id === 'all-groups' ? undefined : activeGroup.id}
            onSelectSession={handleSelectSession}
          />
        )}

      </main>

      {/* Modals */}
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

      {/* Floating Navigation Bar */}
      <FloatingNav
        activeTab={activeNavTab}
        onChangeTab={handleChangeNavTab}
        onOpenGroupSelector={handleOpenGroupSelector}
      />

      {/* Footer */}
      <footer className="w-full max-w-6xl mx-auto px-4 py-8 mt-8 border-t border-[var(--bg-glass-border)] text-center text-xs text-[var(--text-muted)]">
        <p className="font-sans font-medium">
          Denter • Dental School Promotion Hub
        </p>
        <p className="mt-1">
          Public student interface — automatic group schedule orchestration
        </p>
      </footer>

    </div>
  );
}
