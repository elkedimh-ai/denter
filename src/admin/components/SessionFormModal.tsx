import React, { useState, useEffect, useRef } from 'react';
import { X, Calendar, UserPlus } from 'lucide-react';
import { Session, SessionType, Professor } from '../../types/schedule';

interface SessionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Session, 'id'>) => Promise<void>;
  editingSession?: Session | null;
  groups: { id: string; name: string }[];
  professors: Professor[];
  onCreateProfessor?: (data: Omit<Professor, 'id'>) => Promise<Professor | void>;
}

const DEFAULT_TYPE_LABELS: Record<SessionType, string> = {
  lecture: 'Cours / Amphi',
  td: 'TD (Travaux Dirigés)',
  tp: 'TP (Travaux Pratiques)',
  exam: 'Contrôle / Partiel',
};

export const SessionFormModal: React.FC<SessionFormModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  editingSession,
  groups,
  professors,
  onCreateProfessor,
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
    dayLabel: '',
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

  const handleQuickCreateProf = async () => {
    if (!newProfName.trim()) return;
    if (onCreateProfessor) {
      setIsCreatingProf(true);
      try {
        const created = await onCreateProfessor({
          name: newProfName.trim(),
          department: newProfDept.trim() || 'Dental Medicine',
        });
        const nameToUse = created ? created.name : newProfName.trim();
        handleChange('professor', nameToUse);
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

  useEffect(() => {
    if (isOpen) {
      setShowNewProfInput(false);
      setNewProfName('');
      setNewProfDept('');
      if (editingSession) {
        const { id, ...rest } = editingSession;
        setFormData(rest);
      } else {
        setFormData({
          title: '',
          type: 'lecture',
          typeLabel: DEFAULT_TYPE_LABELS.lecture,
          groups: [],
          startTime: '',
          endTime: '',
          dayLabel: '',
          location: '',
          professor: professors[0]?.name || '',
          code: '',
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
  }, [isOpen, editingSession, professors]);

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

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.startTime.trim()) newErrors.startTime = 'Start time is required';
    if (!formData.endTime.trim()) newErrors.endTime = 'End time is required';
    if (!formData.dayLabel.trim()) newErrors.dayLabel = 'Day label is required';
    if (!formData.location.trim()) newErrors.location = 'Location is required';
    if (!formData.professor.trim()) newErrors.professor = 'Professor is required';
    if (!formData.code.trim()) newErrors.code = 'Code is required';
    if (formData.groups.length === 0) newErrors.groups = 'At least one group is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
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
      className="backdrop:bg-black/60 backdrop:backdrop-blur-sm bg-transparent w-full max-w-2xl m-auto p-4 rounded-2xl"
      onCancel={onClose}
    >
      <div className="bg-[var(--bg-primary)] border border-[var(--bg-glass-border)] rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b border-[var(--bg-glass-border)]">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/10 text-amber-500 rounded-lg">
              <Calendar size={20} />
            </div>
            <h2 className="text-xl font-semibold text-[var(--text-primary)] font-sans">
              {editingSession ? 'Edit Session' : 'Create Session'}
            </h2>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)] rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form id="session-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-[var(--text-secondary)] font-sans">Title *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                className={inputClass('title')}
                placeholder="e.g., Introduction to Endodontics"
              />
              {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-[var(--text-secondary)] font-sans">Code *</label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => handleChange('code', e.target.value)}
                className={`${inputClass('code')} font-mono`}
                placeholder="e.g., DENT-201"
              />
              {errors.code && <p className="text-red-500 text-xs mt-1">{errors.code}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-[var(--text-secondary)] font-sans">Day Label *</label>
              <input
                type="text"
                value={formData.dayLabel}
                onChange={(e) => handleChange('dayLabel', e.target.value)}
                className={inputClass('dayLabel')}
                placeholder="e.g., Today, Tomorrow, Friday (Aug 7)"
              />
              {errors.dayLabel && <p className="text-red-500 text-xs mt-1">{errors.dayLabel}</p>}
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-[var(--text-secondary)] font-sans">Type *</label>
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
              <label className="text-sm font-medium text-[var(--text-secondary)] font-sans">Start Time *</label>
              <input
                type="time"
                value={formData.startTime}
                onChange={(e) => handleChange('startTime', e.target.value)}
                className={`${inputClass('startTime')} font-mono`}
              />
              {errors.startTime && <p className="text-red-500 text-xs mt-1">{errors.startTime}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-[var(--text-secondary)] font-sans">End Time *</label>
              <input
                type="time"
                value={formData.endTime}
                onChange={(e) => handleChange('endTime', e.target.value)}
                className={`${inputClass('endTime')} font-mono`}
              />
              {errors.endTime && <p className="text-red-500 text-xs mt-1">{errors.endTime}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-[var(--text-secondary)] font-sans">Location *</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => handleChange('location', e.target.value)}
                className={inputClass('location')}
                placeholder="e.g., Amphi A"
              />
              {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location}</p>}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-[var(--text-secondary)] font-sans">Professor *</label>
                {onCreateProfessor && !showNewProfInput && (
                  <button
                    type="button"
                    onClick={() => setShowNewProfInput(true)}
                    className="text-xs text-amber-500 hover:text-amber-400 font-medium flex items-center gap-1 transition-colors"
                  >
                    <UserPlus size={14} />
                    <span>+ Quick Add</span>
                  </button>
                )}
              </div>

              {showNewProfInput ? (
                <div className="bg-[var(--bg-card)] border border-amber-500/30 rounded-xl p-3 space-y-2">
                  <div className="text-xs font-semibold text-amber-500">Add New Professor</div>
                  <input
                    type="text"
                    value={newProfName}
                    onChange={(e) => setNewProfName(e.target.value)}
                    placeholder="Full Name (e.g. Dr. Jane Doe)"
                    className="w-full bg-[var(--bg-primary)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-1.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                  <input
                    type="text"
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
                <select
                  value={formData.professor}
                  onChange={(e) => handleChange('professor', e.target.value)}
                  className={inputClass('professor')}
                >
                  <option value="" disabled>Select a professor...</option>
                  {professors.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name} ({p.department})
                    </option>
                  ))}
                  {/* If editing an existing session with a custom prof name not in list */}
                  {formData.professor && !professors.some(p => p.name === formData.professor) && (
                    <option value={formData.professor}>{formData.professor}</option>
                  )}
                </select>
              )}
              {errors.professor && <p className="text-red-500 text-xs mt-1">{errors.professor}</p>}
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-[var(--text-secondary)] font-sans">Groups *</label>
              <div className="flex flex-wrap gap-2">
                {groups.map((group) => (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-all border
                      ${formData.groups.includes(group.id)
                        ? 'pill-group border-transparent'
                        : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--bg-glass-border)] hover:bg-[var(--bg-card-hover)]'
                      }`}
                  >
                    {group.name}
                  </button>
                ))}
              </div>
              {errors.groups && <p className="text-red-500 text-xs mt-1">{errors.groups}</p>}
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-[var(--text-secondary)] font-sans">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                className={`${inputClass('description')} min-h-[80px] resize-y`}
                placeholder="Session description..."
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-[var(--text-secondary)] font-sans">Materials Needed (Optional)</label>
              <textarea
                value={formData.materialsNeeded || ''}
                onChange={(e) => handleChange('materialsNeeded', e.target.value)}
                className={`${inputClass('materialsNeeded')} min-h-[60px] resize-y`}
                placeholder="e.g., Articulator, wax..."
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-[var(--text-secondary)] font-sans">Status</label>
              <select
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
                <div className={`w-10 h-5 rounded-full transition-colors flex items-center px-1 ${formData.isHero ? 'bg-amber-500' : 'bg-[var(--bg-card)] border border-[var(--bg-glass-border)]'}`}>
                  <div className={`w-3 h-3 rounded-full bg-white transition-transform ${formData.isHero ? 'translate-x-5' : 'translate-x-0'}`} />
                </div>
                <span className="text-sm font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">Hero Session</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer group">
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
