import React, { useState, useEffect, useRef } from 'react';
import { X, Calendar, UserPlus, MapPin } from 'lucide-react';
import { Session, SessionType, Professor, LocationItem } from '../../types/schedule';
import { SearchableCombobox } from './SearchableCombobox';

interface SessionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Session, 'id'>) => Promise<void>;
  editingSession?: Session | null;
  groups: { id: string; name: string }[];
  professors: Professor[];
  locations?: LocationItem[];
  onCreateProfessor?: (data: Omit<Professor, 'id'>) => Promise<Professor | void>;
  onCreateLocation?: (data: Omit<LocationItem, 'id'>) => Promise<LocationItem | void>;
}

const DEFAULT_TYPE_LABELS: Record<SessionType, string> = {
  lecture: 'Cours / Amphi',
  td: 'TD (Travaux Dirigés)',
  tp: 'TP (Travaux Pratiques)',
  exam: 'Contrôle / Partiel',
};

const getTodayIso = () => new Date().toISOString().split('T')[0];

const getIsoOffset = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
};

function getAutoDayLabel(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return dateStr;
  const [year, month, day] = parts;
  if (!year || !month || !day) return dateStr;

  const selectedDate = new Date(year, month - 1, day);
  const now = new Date();

  const selectedZero = new Date(year, month - 1, day);
  const todayZero = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const diffTime = selectedZero.getTime() - todayZero.getTime();
  const diffDays = Math.round(diffTime / (1000 * 3600 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';

  const dayName = selectedDate.toLocaleDateString('en-US', { weekday: 'short' });
  const monthName = selectedDate.toLocaleDateString('en-US', { month: 'short' });
  return `${dayName} (${monthName} ${day})`;
}

function generateSessionCode(prefix = 'DENT'): string {
  const uuid = crypto.randomUUID();
  const shortSegment = uuid.split('-')[0].toUpperCase();
  return `${prefix}-${shortSegment}`;
}

const EMPTY_LOCATIONS: LocationItem[] = [];

export const SessionFormModal: React.FC<SessionFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editingSession,
  groups,
  professors,
  locations = EMPTY_LOCATIONS,
  onCreateProfessor,
  onCreateLocation,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<Omit<Session, 'id'>>({
    title: '',
    type: 'lecture',
    typeLabel: DEFAULT_TYPE_LABELS.lecture,
    groups: [],
    startTime: '',
    endTime: '',
    date: getTodayIso(),
    dayLabel: 'Today',
    locationId: '',
    professorId: '',
    location: '',
    professor: '',
    code: '',
    description: '',
    materialsNeeded: '',
    status: 'upcoming',
    isHero: false,
    isCrucial: false,
  });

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

  useEffect(() => {
    if (isOpen) {
      setShowNewProfInput(false);
      setNewProfName('');
      setNewProfDept('');
      setShowNewLocInput(false);
      setNewLocName('');
      setNewLocBuilding('');
      if (editingSession) {
        const { id, ...rest } = editingSession;
        const initialDate = rest.date || (rest.startDateObj ? new Date(rest.startDateObj).toISOString().split('T')[0] : getTodayIso());
        setFormData({
          ...rest,
          date: initialDate,
          dayLabel: getAutoDayLabel(initialDate),
          professorId: rest.professorId || professors.find((p) => p.name === rest.professor)?.id || '',
          locationId: rest.locationId || locations.find((l) => l.name === rest.location)?.id || '',
          professor: rest.professor || professors.find((p) => p.id === rest.professorId)?.name || '',
          location: rest.location || locations.find((l) => l.id === rest.locationId)?.name || '',
        });
      } else {
        const initialDate = getTodayIso();
        const defaultProf = professors[0];
        const defaultLoc = locations[0];
        setFormData({
          title: '',
          type: 'lecture',
          typeLabel: DEFAULT_TYPE_LABELS.lecture,
          groups: [],
          startTime: '',
          endTime: '',
          date: initialDate,
          dayLabel: getAutoDayLabel(initialDate),
          locationId: defaultLoc?.id || '',
          professorId: defaultProf?.id || '',
          location: defaultLoc?.name || '',
          professor: defaultProf?.name || '',
          code: generateSessionCode(),
          description: '',
          materialsNeeded: '',
          status: 'upcoming',
          isHero: false,
          isCrucial: false,
        });
      }
      setErrors({});
      dialogRef.current?.showModal();
      document.body.style.overflow = 'hidden';
    } else {
      dialogRef.current?.close();
      document.body.style.overflow = '';
    }
  }, [isOpen, editingSession, professors, locations]);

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

  const toggleGroup = (groupId: string) => {
    setFormData((prev) => {
      const current = prev.groups;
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
    try {
      const autoCode = formData.code.trim() || generateSessionCode();
      await onSubmit({ ...formData, code: autoCode });
      onClose();
    } catch (error) {
      console.error('Failed to submit session:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (field: string) => 
    `w-full bg-[var(--bg-card)] border ${errors[field] ? 'border-red-500' : 'border-[var(--bg-glass-border)]'} rounded-xl px-4 py-2 text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-amber-500 transition-all`;

  return (
    <dialog 
      ref={dialogRef}
      aria-labelledby="session-modal-title"
      className="backdrop:bg-black/60 backdrop:backdrop-blur-sm bg-transparent w-full max-w-2xl m-auto p-4 rounded-2xl"
      onCancel={onClose}
    >
      <div className="bg-[var(--bg-primary)] border border-[var(--bg-glass-border)] rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b border-[var(--bg-glass-border)]">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/10 text-amber-500 rounded-lg">
              <Calendar size={20} />
            </div>
            <h2 id="session-modal-title" className="text-xl font-semibold text-[var(--text-primary)] font-sans">
              {editingSession ? 'Edit Session' : 'Create Session'}
            </h2>
          </div>
          <button 
            type="button"
            onClick={onClose}
            aria-label="Close session modal"
            className="p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)] rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form id="session-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2">
              <label htmlFor="session-title-input" className="text-sm font-medium text-[var(--text-secondary)] font-sans">Title *</label>
              <input
                id="session-title-input"
                aria-label="Session Title"
                type="text"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                className={inputClass('title')}
                placeholder="e.g., Introduction to Endodontics"
              />
              {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
            </div>

            <div className="space-y-2">
              <label htmlFor="session-code-input" className="text-sm font-medium text-[var(--text-secondary)] font-sans">Session Code</label>
              <input
                id="session-code-input"
                aria-label="Session Code"
                type="text"
                readOnly
                value={formData.code || generateSessionCode()}
                className="w-full bg-[var(--bg-card)] border border-[var(--bg-glass-border)] rounded-xl px-3.5 py-2.5 text-[var(--text-muted)] cursor-not-allowed font-mono text-sm"
              />
              <span className="text-xs text-[var(--text-muted)] block">Collision-free SQL UUID generated automatically.</span>
            </div>

            <div className="space-y-2">
              <label htmlFor="session-date-input" className="text-sm font-medium text-[var(--text-secondary)] font-sans">Date *</label>

              <input
                id="session-date-input"
                aria-label="Session Date"
                type="date"
                value={formData.date || ''}
                onChange={(e) => handleDateSelect(e.target.value)}
                className={`${inputClass('date')} font-mono`}
              />

              {/* Quick Presets */}
              <div className="flex items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleDateSelect(getTodayIso())}
                  className={`px-2.5 py-1 text-xs rounded-lg border transition-colors ${
                    formData.date === getTodayIso()
                      ? 'bg-amber-500/20 text-amber-400 border-amber-500/40 font-semibold'
                      : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--bg-glass-border)] hover:bg-[var(--bg-card-hover)]'
                  }`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => handleDateSelect(getIsoOffset(1))}
                  className={`px-2.5 py-1 text-xs rounded-lg border transition-colors ${
                    formData.date === getIsoOffset(1)
                      ? 'bg-amber-500/20 text-amber-400 border-amber-500/40 font-semibold'
                      : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--bg-glass-border)] hover:bg-[var(--bg-card-hover)]'
                  }`}
                >
                  Tomorrow
                </button>
                <button
                  type="button"
                  onClick={() => handleDateSelect(getIsoOffset(2))}
                  className={`px-2.5 py-1 text-xs rounded-lg border transition-colors ${
                    formData.date === getIsoOffset(2)
                      ? 'bg-amber-500/20 text-amber-400 border-amber-500/40 font-semibold'
                      : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--bg-glass-border)] hover:bg-[var(--bg-card-hover)]'
                  }`}
                >
                  +2 Days
                </button>
              </div>

              <div className="text-xs text-[var(--text-muted)] flex items-center justify-between pt-1 px-1">
                <span>Display Label:</span>
                <span className="font-semibold text-amber-500">{formData.dayLabel || 'None'}</span>
              </div>

              {errors.date && <p className="text-red-500 text-xs mt-1">{errors.date}</p>}
            </div>

            <div className="space-y-2 md:col-span-2">
              <span className="text-sm font-medium text-[var(--text-secondary)] font-sans block">Type *</span>
              <div className="flex flex-wrap gap-2">
                {(['lecture', 'td', 'tp', 'exam'] as SessionType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => handleChange('type', type)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all border
                      ${formData.type === type 
                        ? 'pill-' + type + ' border-transparent' 
                        : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--bg-glass-border)] hover:bg-[var(--bg-card-hover)]'
                      }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label htmlFor="session-start-time-input" className="text-sm font-medium text-[var(--text-secondary)] font-sans">Start Time *</label>
              <input
                id="session-start-time-input"
                aria-label="Start Time"
                type="time"
                value={formData.startTime}
                onChange={(e) => handleChange('startTime', e.target.value)}
                className={`${inputClass('startTime')} font-mono`}
              />
              {errors.startTime && <p className="text-red-500 text-xs mt-1">{errors.startTime}</p>}
            </div>

            <div className="space-y-2">
              <label htmlFor="session-end-time-input" className="text-sm font-medium text-[var(--text-secondary)] font-sans">End Time *</label>
              <input
                id="session-end-time-input"
                aria-label="End Time"
                type="time"
                value={formData.endTime}
                onChange={(e) => handleChange('endTime', e.target.value)}
                className={`${inputClass('endTime')} font-mono`}
              />
              {errors.endTime && <p className="text-red-500 text-xs mt-1">{errors.endTime}</p>}
            </div>

            {/* Location Field */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[var(--text-secondary)] font-sans">Location *</span>
                {onCreateLocation && !showNewLocInput && (
                  <button
                    type="button"
                    onClick={() => setShowNewLocInput(true)}
                    className="text-xs text-amber-500 hover:text-amber-400 font-medium flex items-center gap-1 transition-colors"
                  >
                    <MapPin size={13} />
                    <span>+ Quick Add</span>
                  </button>
                )}
              </div>

              {showNewLocInput ? (
                <div className="bg-[var(--bg-card)] border border-amber-500/30 rounded-xl p-3 space-y-2">
                  <div className="text-xs font-semibold text-amber-500">Add New Location</div>
                  <input
                    type="text"
                    aria-label="New Location Name"
                    value={newLocName}
                    onChange={(e) => setNewLocName(e.target.value)}
                    placeholder="Location Name (e.g. Amphi A)"
                    className="w-full bg-[var(--bg-primary)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-1.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                  <input
                    type="text"
                    aria-label="New Location Building or Pavilion"
                    value={newLocBuilding}
                    onChange={(e) => setNewLocBuilding(e.target.value)}
                    placeholder="Building / Pavilion (e.g. Main Building)"
                    className="w-full bg-[var(--bg-primary)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-1.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowNewLocInput(false)}
                      className="px-2.5 py-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleQuickCreateLoc}
                      disabled={isCreatingLoc || !newLocName.trim()}
                      className="px-3 py-1 bg-amber-500 text-black font-semibold text-xs rounded-lg hover:bg-amber-400 transition-colors disabled:opacity-50"
                    >
                      {isCreatingLoc ? 'Saving...' : 'Add & Select'}
                    </button>
                  </div>
                </div>
              ) : (
                <SearchableCombobox
                  value={formData.locationId || formData.location || ''}
                  onChange={(val) => {
                    const matched = locations.find((l) => l.id === val || l.name === val);
                    setFormData((prev) => ({
                      ...prev,
                      locationId: matched ? matched.id : val,
                      location: matched ? matched.name : val,
                    }));
                    if (errors.locationId || errors.location) {
                      setErrors((prev) => {
                        const next = { ...prev };
                        delete next.locationId;
                        delete next.location;
                        return next;
                      });
                    }
                  }}
                  options={locations.map((l) => ({
                    id: l.id,
                    label: l.name,
                    sublabel: l.building || undefined,
                  }))}
                  placeholder="Select or search location..."
                  searchPlaceholder="Search locations..."
                  onQuickAdd={onCreateLocation ? () => setShowNewLocInput(true) : undefined}
                  quickAddLabel="+ Add New Location"
                  hasError={Boolean(errors.locationId || errors.location)}
                />
              )}
              {(errors.locationId || errors.location) && (
                <p className="text-red-500 text-xs mt-1">{errors.locationId || errors.location}</p>
              )}
            </div>

            {/* Professor Field */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[var(--text-secondary)] font-sans">Professor *</span>
                {onCreateProfessor && !showNewProfInput && (
                  <button
                    type="button"
                    onClick={() => setShowNewProfInput(true)}
                    className="text-xs text-amber-500 hover:text-amber-400 font-medium flex items-center gap-1 transition-colors"
                  >
                    <UserPlus size={13} />
                    <span>+ Quick Add</span>
                  </button>
                )}
              </div>

              {showNewProfInput ? (
                <div className="bg-[var(--bg-card)] border border-amber-500/30 rounded-xl p-3 space-y-2">
                  <div className="text-xs font-semibold text-amber-500">Add New Professor</div>
                  <input
                    type="text"
                    aria-label="New Professor Full Name"
                    value={newProfName}
                    onChange={(e) => setNewProfName(e.target.value)}
                    placeholder="Full Name (e.g. Dr. Jane Doe)"
                    className="w-full bg-[var(--bg-primary)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-1.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                  <input
                    type="text"
                    aria-label="New Professor Department"
                    value={newProfDept}
                    onChange={(e) => setNewProfDept(e.target.value)}
                    placeholder="Department (e.g. Endodontics)"
                    className="w-full bg-[var(--bg-primary)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-1.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setShowNewProfInput(false)}
                      className="px-2.5 py-1 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleQuickCreateProf}
                      disabled={isCreatingProf || !newProfName.trim()}
                      className="px-3 py-1 bg-amber-500 text-black font-semibold text-xs rounded-lg hover:bg-amber-400 transition-colors disabled:opacity-50"
                    >
                      {isCreatingProf ? 'Saving...' : 'Add & Select'}
                    </button>
                  </div>
                </div>
              ) : (
                <SearchableCombobox
                  value={formData.professorId || formData.professor || ''}
                  onChange={(val) => {
                    const matched = professors.find((p) => p.id === val || p.name === val);
                    setFormData((prev) => ({
                      ...prev,
                      professorId: matched ? matched.id : val,
                      professor: matched ? matched.name : val,
                    }));
                    if (errors.professorId || errors.professor) {
                      setErrors((prev) => {
                        const next = { ...prev };
                        delete next.professorId;
                        delete next.professor;
                        return next;
                      });
                    }
                  }}
                  options={professors.map((p) => ({
                    id: p.id,
                    label: p.name,
                    sublabel: p.department,
                  }))}
                  placeholder="Select or search professor..."
                  searchPlaceholder="Search professors..."
                  onQuickAdd={onCreateProfessor ? () => setShowNewProfInput(true) : undefined}
                  quickAddLabel="+ Add New Professor"
                  hasError={Boolean(errors.professorId || errors.professor)}
                />
              )}
              {(errors.professorId || errors.professor) && (
                <p className="text-red-500 text-xs mt-1">{errors.professorId || errors.professor}</p>
              )}
            </div>

            <div className="space-y-2 md:col-span-2">
              <span className="text-sm font-medium text-[var(--text-secondary)] font-sans block">Groups *</span>
              <div className="flex flex-wrap gap-2">
                {(() => {
                  const groupSet = new Set(formData.groups);
                  return groups.map((group) => {
                    const isSelected = groupSet.has(group.id);
                    return (
                      <button
                        key={group.id}
                        type="button"
                        onClick={() => toggleGroup(group.id)}
                        className={`px-3 py-1.5 rounded-lg text-sm transition-all border
                          ${isSelected
                            ? 'pill-group border-transparent'
                            : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--bg-glass-border)] hover:bg-[var(--bg-card-hover)]'
                          }`}
                      >
                        {group.name}
                      </button>
                    );
                  });
                })()}
              </div>
              {errors.groups && <p className="text-red-500 text-xs mt-1">{errors.groups}</p>}
            </div>

            <div className="space-y-2 md:col-span-2">
              <label htmlFor="session-desc-textarea" className="text-sm font-medium text-[var(--text-secondary)] font-sans">Description</label>
              <textarea
                id="session-desc-textarea"
                aria-label="Description"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                className={`${inputClass('description')} min-h-[80px] resize-y`}
                placeholder="Session description..."
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label htmlFor="session-materials-textarea" className="text-sm font-medium text-[var(--text-secondary)] font-sans">Materials Needed (Optional)</label>
              <textarea
                id="session-materials-textarea"
                aria-label="Materials Needed"
                value={formData.materialsNeeded || ''}
                onChange={(e) => handleChange('materialsNeeded', e.target.value)}
                className={`${inputClass('materialsNeeded')} min-h-[60px] resize-y`}
                placeholder="e.g., Articulator, wax..."
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="session-status-select" className="text-sm font-medium text-[var(--text-secondary)] font-sans">Status</label>
              <select
                id="session-status-select"
                aria-label="Status"
                value={formData.status}
                onChange={(e) => handleChange('status', e.target.value)}
                className={inputClass('status')}
              >
                <option value="upcoming">Upcoming</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div className="space-y-2 flex flex-col justify-center pt-6 gap-3 md:col-span-1">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  aria-label="Hero Session"
                  checked={formData.isHero || false}
                  onChange={(e) => handleChange('isHero', e.target.checked)}
                  className="sr-only"
                />
                <div className={`w-10 h-5 rounded-full transition-colors flex items-center px-1 ${formData.isHero ? 'bg-amber-500' : 'bg-[var(--bg-card)] border border-[var(--bg-glass-border)]'}`}>
                  <div className={`w-3 h-3 rounded-full bg-white transition-transform ${formData.isHero ? 'translate-x-5' : 'translate-x-0'}`} />
                </div>
                <span className="text-sm font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">Hero Session</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  aria-label="Crucial Session"
                  checked={formData.isCrucial || false}
                  onChange={(e) => handleChange('isCrucial', e.target.checked)}
                  className="sr-only"
                />
                <div className={`w-10 h-5 rounded-full transition-colors flex items-center px-1 ${formData.isCrucial ? 'bg-red-500' : 'bg-[var(--bg-card)] border border-[var(--bg-glass-border)]'}`}>
                  <div className={`w-3 h-3 rounded-full bg-white transition-transform ${formData.isCrucial ? 'translate-x-5' : 'translate-x-0'}`} />
                </div>
                <span className="text-sm font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">Crucial Session</span>
              </label>
            </div>
          </div>
        </form>

        <div className="flex items-center justify-end gap-3 p-6 border-t border-[var(--bg-glass-border)] bg-[var(--bg-card)]">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-6 py-2.5 rounded-xl text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-glass-border)] transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="session-form"
            disabled={isSubmitting}
            className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-amber-500 text-black hover:bg-amber-400 transition-colors disabled:opacity-50 active:scale-95"
          >
            {isSubmitting ? 'Saving...' : 'Save Session'}
          </button>
        </div>
      </div>
    </dialog>
  );
};
