import { useState, useCallback } from 'react';
import { AdminSection } from '../types/schedule';
import { useDataService } from './hooks/useDataService';
import { PinGate } from './components/PinGate';
import { AdminLayout } from './components/AdminLayout';
import { SessionsSection } from './components/SessionsSection';
import { NotificationsSection } from './components/NotificationsSection';
import { GroupsSection } from './components/GroupsSection';
import { ProfessorsSection } from './components/ProfessorsSection';
import { ToastContainer } from './components/ToastContainer';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';

export default function AdminApp() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('denter_admin_auth') === 'true';
  });

  const [activeSection, setActiveSection] = useState<AdminSection>('sessions');

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    entityType: string;
    entityName: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  const {
    sessions,
    notifications,
    groups,
    professors,
    loading,
    createSession,
    updateSession,
    deleteSession,
    createNotification,
    updateNotification,
    deleteNotification,
    createGroup,
    updateGroup,
    deleteGroup,
    createProfessor,
    updateProfessor,
    deleteProfessor,
    toasts,
    dismissToast,
  } = useDataService();

  const handleLogout = useCallback(() => {
    sessionStorage.removeItem('denter_admin_auth');
    setIsAuthenticated(false);
  }, []);

  // Wrapped delete handlers that go through confirmation modal
  const handleDeleteSession = useCallback(async (id: string) => {
    const session = sessions.find((s) => s.id === id);
    setDeleteTarget({
      id,
      entityType: 'session',
      entityName: session?.title || 'this session',
      onConfirm: () => deleteSession(id),
    });
  }, [sessions, deleteSession]);

  const handleDeleteNotification = useCallback(async (id: string) => {
    const notification = notifications.find((n) => n.id === id);
    setDeleteTarget({
      id,
      entityType: 'notification',
      entityName: notification?.title || 'this notification',
      onConfirm: () => deleteNotification(id),
    });
  }, [notifications, deleteNotification]);

  const handleDeleteGroup = useCallback(async (id: string) => {
    const group = groups.find((g) => g.id === id);
    setDeleteTarget({
      id,
      entityType: 'group',
      entityName: group?.name || 'this group',
      onConfirm: () => deleteGroup(id),
    });
  }, [groups, deleteGroup]);

  const handleDeleteProfessor = useCallback(async (id: string) => {
    const professor = professors.find((p) => p.id === id);
    setDeleteTarget({
      id,
      entityType: 'professor',
      entityName: professor?.name || 'this professor',
      onConfirm: () => deleteProfessor(id),
    });
  }, [professors, deleteProfessor]);

  const handleConfirmDelete = useCallback(async () => {
    if (deleteTarget) {
      await deleteTarget.onConfirm();
      setDeleteTarget(null);
    }
  }, [deleteTarget]);

  // PIN gate
  if (!isAuthenticated) {
    return <PinGate onAuthenticated={() => setIsAuthenticated(true)} />;
  }

  // Loading skeleton
  if (loading) {
    return (
      <AdminLayout
        activeSection={activeSection}
        onChangeSection={setActiveSection}
        onLogout={handleLogout}
      >
        <div className="space-y-4 animate-pulse">
          <div className="h-10 bg-[var(--bg-card)] rounded-xl w-48" />
          <div className="h-6 bg-[var(--bg-card)] rounded-lg w-32" />
          <div className="space-y-3 mt-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-14 bg-[var(--bg-card)] rounded-xl" />
            ))}
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <>
      <AdminLayout
        activeSection={activeSection}
        onChangeSection={setActiveSection}
        onLogout={handleLogout}
      >
        {activeSection === 'sessions' && (
          <SessionsSection
            sessions={sessions}
            groups={groups}
            professors={professors}
            onCreateSession={createSession}
            onUpdateSession={updateSession}
            onDeleteSession={handleDeleteSession}
            onCreateProfessor={createProfessor}
          />
        )}

        {activeSection === 'notifications' && (
          <NotificationsSection
            notifications={notifications}
            onCreateNotification={createNotification}
            onUpdateNotification={updateNotification}
            onDeleteNotification={handleDeleteNotification}
          />
        )}

        {activeSection === 'groups' && (
          <GroupsSection
            groups={groups}
            sessions={sessions}
            onCreateGroup={createGroup}
            onUpdateGroup={updateGroup}
            onDeleteGroup={handleDeleteGroup}
          />
        )}

        {activeSection === 'professors' && (
          <ProfessorsSection
            professors={professors}
            sessions={sessions}
            onCreateProfessor={createProfessor}
            onUpdateProfessor={updateProfessor}
            onDeleteProfessor={handleDeleteProfessor}
          />
        )}
      </AdminLayout>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        entityType={deleteTarget?.entityType || ''}
        entityName={deleteTarget?.entityName || ''}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
