import { useState } from 'react';
import { Session, SessionType, Professor, LocationItem } from '../../types/schedule';
import { DEFAULT_TYPE_LABELS, getAutoDayLabel, generateSessionCode, getInitialFormData, parseSessionStartDate } from './sessionFormHelpers';

interface UseSessionFormParams {
  onClose: () => void;
  onSubmit: (data: Omit<Session, 'id'>) => Promise<void>;
  editingSession?: Session | null;
  professors: Professor[];
  locations: LocationItem[];
  onCreateProfessor?: (data: Omit<Professor, 'id'>) => Promise<Professor | void>;
  onCreateLocation?: (data: Omit<LocationItem, 'id'>) => Promise<LocationItem | void>;
}

export function useSessionForm({
  onClose,
  onSubmit,
  editingSession,
  professors,
  locations,
  onCreateProfessor,
  onCreateLocation,
}: UseSessionFormParams) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<Omit<Session, 'id'>>(() =>
    getInitialFormData(editingSession, professors, locations)
  );

  const [showNewProfInput, setShowNewProfInput] = useState(false);
  const [newProfName, setNewProfName] = useState('');
  const [newProfDept, setNewProfDept] = useState('');
  const [isCreatingProf, setIsCreatingProf] = useState(false);

  const [showNewLocInput, setShowNewLocInput] = useState(false);
  const [newLocName, setNewLocName] = useState('');
  const [newLocBuilding, setNewLocBuilding] = useState('');
  const [isCreatingLoc, setIsCreatingLoc] = useState(false);

  const handleQuickCreateProf = async () => {
    if (!newProfName.trim()) return;
    if (onCreateProfessor) {
      setIsCreatingProf(true);
      try {
        const created = await onCreateProfessor({
          name: newProfName.trim(),
          department: newProfDept.trim() || 'Dental Medicine',
        });
        const profId = created?.id || '';
        const profName = created ? created.name : newProfName.trim();
        setFormData((prev) => ({
          ...prev,
          professorId: profId,
          professor: profName,
        }));
        if (errors.professorId || errors.professor) {
          setErrors((prev) => {
            const next = { ...prev };
            delete next.professorId;
            delete next.professor;
            return next;
          });
        }
        setShowNewProfInput(false);
        setNewProfName('');
        setNewProfDept('');
      } catch (err) {
        console.error('Failed to create professor', err);
      } finally {
        setIsCreatingProf(false);
      }
    }
  };

  const handleQuickCreateLoc = async () => {
    if (!newLocName.trim()) return;
    if (onCreateLocation) {
      setIsCreatingLoc(true);
      try {
        const created = await onCreateLocation({
          name: newLocName.trim(),
          building: newLocBuilding.trim() || 'Main Building',
        });
        const locId = created?.id || '';
        const locName = created ? created.name : newLocName.trim();
        setFormData((prev) => ({
          ...prev,
          locationId: locId,
          location: locName,
        }));
        if (errors.locationId || errors.location) {
          setErrors((prev) => {
            const next = { ...prev };
            delete next.locationId;
            delete next.location;
            return next;
          });
        }
        setShowNewLocInput(false);
        setNewLocName('');
        setNewLocBuilding('');
      } catch (err) {
        console.error('Failed to create location', err);
      } finally {
        setIsCreatingLoc(false);
      }
    }
  };

  const handleChange = (field: keyof Omit<Session, 'id'>, value: any) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'type') {
        next.typeLabel = DEFAULT_TYPE_LABELS[value as SessionType];
      }
      return next;
    });
    
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const toggleGroup = (groupId: string, allGroupIds?: string[]) => {
    setFormData((prev) => {
      const current = prev.groups;
      if (groupId === 'all') {
        const allIds = allGroupIds || [];
        const currentSet = new Set(current);
        const isAllSelected = allIds.length > 0 && allIds.every((id) => currentSet.has(id));
        const next = isAllSelected ? [] : [...allIds];
        return { ...prev, groups: next };
      }

      const next = current.includes(groupId)
        ? current.filter((id) => id !== groupId)
        : [...current, groupId];
      return { ...prev, groups: next };
    });
    if (errors.groups) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.groups;
        return next;
      });
    }
  };

  const handleDateSelect = (dateStr: string) => {
    const autoLabel = getAutoDayLabel(dateStr);
    setFormData((prev) => ({
      ...prev,
      date: dateStr,
      dayLabel: autoLabel,
    }));
    if (errors.date || errors.dayLabel) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.date;
        delete next.dayLabel;
        return next;
      });
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.startTime.trim()) newErrors.startTime = 'Start time is required';
    if (!formData.endTime.trim()) newErrors.endTime = 'End time is required';
    if (formData.startTime && formData.endTime && formData.startTime >= formData.endTime) {
      newErrors.endTime = 'End time must be after start time';
    }
    if (!formData.date?.trim()) newErrors.date = 'Date is required';
    if (!formData.dayLabel?.trim()) newErrors.dayLabel = 'Day label is required';
    if (!formData.locationId?.trim() && !formData.location?.trim()) newErrors.locationId = 'Location is required';
    if (!formData.professorId?.trim() && !formData.professor?.trim()) newErrors.professorId = 'Professor is required';
    if (formData.groups.length === 0) newErrors.groups = 'At least one group is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setFormError(null);
    try {
      const autoCode = formData.code.trim() || generateSessionCode();
      const startDateObj = parseSessionStartDate(formData.date, formData.startTime, formData.startDateObj);
      await onSubmit({ ...formData, code: autoCode, startDateObj });
      onClose();
    } catch (error) {
      console.error('Failed to submit session:', error);
      setFormError(error instanceof Error ? error.message : String(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    formData,
    setFormData,
    errors,
    setErrors,
    isSubmitting,
    formError,
    setFormError,
    showNewProfInput,
    setShowNewProfInput,
    newProfName,
    setNewProfName,
    newProfDept,
    setNewProfDept,
    isCreatingProf,
    showNewLocInput,
    setShowNewLocInput,
    newLocName,
    setNewLocName,
    newLocBuilding,
    setNewLocBuilding,
    isCreatingLoc,
    handleQuickCreateProf,
    handleQuickCreateLoc,
    handleChange,
    toggleGroup,
    handleDateSelect,
    handleSubmit,
  };
}
