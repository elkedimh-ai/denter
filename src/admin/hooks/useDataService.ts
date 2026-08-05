import { useState, useEffect, useCallback, useRef } from 'react';
import { Session, NotificationItem, Group, Professor, LocationItem } from '../../types/schedule';
import { InMemoryDataService, DataService } from '../services/dataService';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export const useDataService = () => {
  const serviceRef = useRef<DataService | null>(null);
  
  if (!serviceRef.current) {
    serviceRef.current = new InMemoryDataService();
  }
  
  const service = serviceRef.current;

  const [sessions, setSessions] = useState<Session[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [professors, setProfessors] = useState<Professor[]>([]);
  const [locations, setLocations] = useState<LocationItem[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = crypto.randomUUID();
    setToasts((prev) => [...prev, { id, message, type }]);
    
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    let mounted = true;

    const loadInitialData = async () => {
      try {
        setLoading(true);
        const [loadedSessions, loadedNotifications, loadedGroups, loadedProfessors, loadedLocations] = await Promise.all([
          service.sessions.getAll(),
          service.notifications.getAll(),
          service.groups.getAll(),
          service.professors.getAll(),
          service.locations.getAll(),
        ]);

        if (mounted) {
          setSessions(loadedSessions);
          setNotifications(loadedNotifications);
          setGroups(loadedGroups);
          setProfessors(loadedProfessors);
          setLocations(loadedLocations);
        }
      } catch (error) {
        if (mounted) showToast('Failed to load initial data', 'error');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadInitialData();

    return () => {
      mounted = false;
    };
  }, [service, showToast]);

  // Session CRUD
  const createSession = async (data: Omit<Session, 'id'>) => {
    try {
      const newSession = await service.sessions.create(data);
      setSessions((prev) => [...prev, newSession]);
      showToast('Session created successfully', 'success');
    } catch (error) {
      showToast('Failed to create session', 'error');
      throw error;
    }
  };

  const updateSession = async (id: string, data: Partial<Session>) => {
    try {
      const updatedSession = await service.sessions.update(id, data);
      setSessions((prev) => prev.map((s) => (s.id === id ? updatedSession : s)));
      showToast('Session updated successfully', 'success');
    } catch (error) {
      showToast('Failed to update session', 'error');
      throw error;
    }
  };

  const deleteSession = async (id: string) => {
    try {
      await service.sessions.delete(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
      showToast('Session deleted successfully', 'success');
    } catch (error) {
      showToast('Failed to delete session', 'error');
      throw error;
    }
  };

  // Notification CRUD
  const createNotification = async (data: Omit<NotificationItem, 'id'>) => {
    try {
      const newNotification = await service.notifications.create(data);
      setNotifications((prev) => [...prev, newNotification]);
      showToast('Notification created successfully', 'success');
    } catch (error) {
      showToast('Failed to create notification', 'error');
      throw error;
    }
  };

  const updateNotification = async (id: string, data: Partial<NotificationItem>) => {
    try {
      const updatedNotification = await service.notifications.update(id, data);
      setNotifications((prev) => prev.map((n) => (n.id === id ? updatedNotification : n)));
      showToast('Notification updated successfully', 'success');
    } catch (error) {
      showToast('Failed to update notification', 'error');
      throw error;
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await service.notifications.delete(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      showToast('Notification deleted successfully', 'success');
    } catch (error) {
      showToast('Failed to delete notification', 'error');
      throw error;
    }
  };

  // Group CRUD
  const createGroup = async (data: Omit<Group, 'id'> & { id?: string }) => {
    try {
      const newGroup = await service.groups.create(data);
      setGroups((prev) => [...prev, newGroup]);
      showToast('Group created successfully', 'success');
    } catch (error) {
      showToast('Failed to create group', 'error');
      throw error;
    }
  };

  const updateGroup = async (id: string, data: Partial<Group>) => {
    try {
      const updatedGroup = await service.groups.update(id, data);
      setGroups((prev) => prev.map((g) => (g.id === id ? updatedGroup : g)));
      showToast('Group updated successfully', 'success');
    } catch (error) {
      showToast('Failed to update group', 'error');
      throw error;
    }
  };

  const deleteGroup = async (id: string) => {
    try {
      await service.groups.delete(id);
      setGroups((prev) => prev.filter((g) => g.id !== id));
      
      // Cascade: Remove group reference from sessions
      const affectedSessions = sessions.filter((s) => s.groups.includes(id));
      if (affectedSessions.length > 0) {
        await Promise.all(
          affectedSessions.map((s) => {
            const newGroups = s.groups.filter((gId) => gId !== id);
            return service.sessions.update(s.id, { groups: newGroups });
          })
        );
        setSessions((prevSessions) =>
          prevSessions.map((s) =>
            s.groups.includes(id) ? { ...s, groups: s.groups.filter((gId) => gId !== id) } : s
          )
        );
      }

      showToast('Group deleted successfully', 'success');
    } catch (error) {
      showToast('Failed to delete group', 'error');
      throw error;
    }
  };

  // Professor CRUD
  const createProfessor = async (data: Omit<Professor, 'id'>) => {
    try {
      const newProfessor = await service.professors.create(data);
      setProfessors((prev) => [...prev, newProfessor]);
      showToast('Professor created successfully', 'success');
      return newProfessor;
    } catch (error) {
      showToast('Failed to create professor', 'error');
      throw error;
    }
  };

  const updateProfessor = async (id: string, data: Partial<Professor>) => {
    try {
      const oldProf = professors.find((p) => p.id === id);
      const updatedProfessor = await service.professors.update(id, data);
      setProfessors((prev) => prev.map((p) => (p.id === id ? updatedProfessor : p)));

      // If professor name was updated, cascade update to all sessions referencing the old name
      if (oldProf && data.name && oldProf.name !== data.name) {
        const oldName = oldProf.name;
        const newName = data.name;
        const affectedSessions = sessions.filter(
          (s) => s.professor === oldName || s.professor === id
        );

        if (affectedSessions.length > 0) {
          await Promise.all(
            affectedSessions.map((s) =>
              service.sessions.update(s.id, { professor: newName })
            )
          );
          setSessions((prevSessions) =>
            prevSessions.map((s) =>
              s.professor === oldName || s.professor === id ? { ...s, professor: newName } : s
            )
          );
        }
      }

      showToast('Professor updated successfully', 'success');
      return updatedProfessor;
    } catch (error) {
      showToast('Failed to update professor', 'error');
      throw error;
    }
  };

  const deleteProfessor = async (id: string) => {
    try {
      await service.professors.delete(id);
      setProfessors((prev) => prev.filter((p) => p.id !== id));
      showToast('Professor deleted successfully', 'success');
    } catch (error) {
      showToast('Failed to delete professor', 'error');
      throw error;
    }
  };

  // Location CRUD
  const createLocation = async (data: Omit<LocationItem, 'id'>) => {
    try {
      const newLocation = await service.locations.create(data);
      setLocations((prev) => [...prev, newLocation]);
      showToast('Location created successfully', 'success');
      return newLocation;
    } catch (error) {
      showToast('Failed to create location', 'error');
      throw error;
    }
  };

  const updateLocation = async (id: string, data: Partial<LocationItem>) => {
    try {
      const oldLoc = locations.find((l) => l.id === id);
      const updatedLocation = await service.locations.update(id, data);
      setLocations((prev) => prev.map((l) => (l.id === id ? updatedLocation : l)));

      // If location name was updated, cascade to sessions referencing old location name
      if (oldLoc && data.name && oldLoc.name !== data.name) {
        const oldName = oldLoc.name;
        const newName = data.name;
        const affectedSessions = sessions.filter((s) => s.location === oldName);
        if (affectedSessions.length > 0) {
          await Promise.all(
            affectedSessions.map((s) => service.sessions.update(s.id, { location: newName }))
          );
          setSessions((prev) =>
            prev.map((s) => (s.location === oldName ? { ...s, location: newName } : s))
          );
        }
      }

      showToast('Location updated successfully', 'success');
      return updatedLocation;
    } catch (error) {
      showToast('Failed to update location', 'error');
      throw error;
    }
  };

  const deleteLocation = async (id: string) => {
    try {
      await service.locations.delete(id);
      setLocations((prev) => prev.filter((l) => l.id !== id));
      showToast('Location deleted successfully', 'success');
    } catch (error) {
      showToast('Failed to delete location', 'error');
      throw error;
    }
  };

  return {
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
  };
};
