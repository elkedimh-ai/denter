import { useState, useCallback } from 'react';
import { AdminSection } from '../types/schedule';
import { useDataService } from './hooks/useDataService';
import { PinGate } from './components/PinGate';
import { AdminLayout } from './components/AdminLayout';
import { SessionsSection } from './components/SessionsSection';
import { NotificationsSection } from './components/NotificationsSection';
import { GroupsSection } from './components/GroupsSection';
import { ProfessorsSection } from './components/ProfessorsSection';
import { LocationsSection } from './components/LocationsSection';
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
    locations,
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
    createLocation,
    updateLocation,
    deleteLocation,
    toasts,
    dismissToast,
  } = useDataService();

  const handleLogout = useCallback(() => {
    sessionStorage.removeItem('denter_admin_auth');
    setIsAuthenticated(false);
  }, []);

  // Wrapped delete helper that opens confirmation modal
  const requestDelete = useCallback((id: string, entityType: string, entityName: string, onConfirm: () => Promise<void>) => {
    setDeleteTarget({ id, entityType, entityName, onConfirm });
  }, []);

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
            locations={locations}
            onCreateSession={createSession}
            onUpdateSession={updateSession}
            onDeleteSession={async (id) => requestDelete(id, 'session', sessions.find((s) => s.id === id)?.title || 'this session', () => deleteSession(id))}
            onCreateProfessor={createProfessor}
            onCreateLocation={createLocation}
          />
        )}

        {activeSection === 'notifications' && (
          <NotificationsSection
            notifications={notifications}
            onCreateNotification={createNotification}
            onUpdateNotification={updateNotification}
            onDeleteNotification={async (id) => requestDelete(id, 'notification', notifications.find((n) => n.id === id)?.title || 'this notification', () => deleteNotification(id))}
          />
        )}

        {activeSection === 'groups' && (
          <GroupsSection
            groups={groups}
            sessions={sessions}
            onCreateGroup={createGroup}
            onUpdateGroup={updateGroup}
            onDeleteGroup={async (id) => requestDelete(id, 'group', groups.find((g) => g.id === id)?.name || 'this group', () => deleteGroup(id))}
          />
        )}

        {activeSection === 'professors' && (
          <ProfessorsSection
            professors={professors}
            sessions={sessions}
            onCreateProfessor={createProfessor}
            onUpdateProfessor={updateProfessor}
            onDeleteProfessor={async (id) => requestDelete(id, 'professor', professors.find((p) => p.id === id)?.name || 'this professor', () => deleteProfessor(id))}
          />
        )}

        {activeSection === 'locations' && (
          <LocationsSection
            locations={locations}
            sessions={sessions}
            onCreateLocation={createLocation}
            onUpdateLocation={updateLocation}
            onDeleteLocation={async (id) => requestDelete(id, 'location', locations.find((l) => l.id === id)?.name || 'this location', () => deleteLocation(id))}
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
