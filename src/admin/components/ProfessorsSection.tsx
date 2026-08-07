import React, { useState, useRef } from 'react';
import { GraduationCap, Plus, Edit2, Trash2, Mail, Phone, X, AlertCircle } from 'lucide-react';
import type { Professor } from '../../types/schedule';

interface ProfessorsSectionProps {
  professors: Professor[];
  sessions: Array<{ id: string; title: string; professor?: string; dayLabel?: string; startTime: string }>;
  onCreateProfessor: (data: Omit<Professor, 'id'>) => Promise<Professor | void>;
  onUpdateProfessor: (id: string, data: Partial<Professor>) => Promise<Professor | void>;
  onDeleteProfessor: (id: string) => Promise<void>;
}

export function ProfessorsSection({
  professors,
  sessions,
  onCreateProfessor,
  onUpdateProfessor,
  onDeleteProfessor
}: ProfessorsSectionProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Omit<Professor, 'id'>>({
    name: '',
    department: '',
    email: '',
    phone: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const openDialog = (professor?: Professor) => {
    setFormError(null);
    if (professor) {
      setEditingId(professor.id);
      setFormData({
        name: professor.name,
        department: professor.department,
        email: professor.email || '',
        phone: professor.phone || ''
      });
    } else {
      setEditingId(null);
      setFormData({
        name: '',
        department: '',
        email: '',
        phone: ''
      });
    }
    dialogRef.current?.showModal();
  };

  const closeDialog = () => {
    dialogRef.current?.close();
    setEditingId(null);
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFormError(null);
    try {
      const dataToSubmit = {
        ...formData,
        email: formData.email ? formData.email : undefined,
        phone: formData.phone ? formData.phone : undefined,
      };

      if (editingId) {
        await onUpdateProfessor(editingId, dataToSubmit);
      } else {
        await onCreateProfessor(dataToSubmit);
      }
      closeDialog();
    } catch (err) {
      console.error(err);
      setFormError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (profId: string) => {
    try {
      await onDeleteProfessor(profId);
    } catch (err) {
      console.error(err);
    }
  };

  const getSessionCount = (prof: Professor) => {
    // Assuming session.professor could store the ID or the exact name string
    return sessions.filter(s => s.professor === prof.id || s.professor === prof.name).length;
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-[var(--bg-glass)] border border-[var(--bg-glass-border)]">
            <GraduationCap className="w-5 h-5 text-[var(--text-primary)]" />
          </div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Professors</h2>
          <span className="px-2 py-1 rounded-full bg-[var(--bg-glass)] text-xs font-medium text-[var(--text-secondary)] border border-[var(--bg-glass-border)]">
            {professors.length}
          </span>
        </div>
        <button
          onClick={() => openDialog()}
          className="flex items-center gap-2 px-5 py-2.5 bg-sky-aqua-500 text-black font-semibold rounded-xl hover:bg-sky-aqua-400 transition-colors active:scale-95 shadow-lg shadow-sky-aqua-500/20"
        >
          <Plus className="w-4 h-4" />
          New Professor
        </button>
      </div>

      {professors.length === 0 ? (
        <div className="glass-card p-8 flex flex-col items-center justify-center text-center gap-3">
          <GraduationCap className="w-8 h-8 text-[var(--text-muted)]" />
          <p className="text-[var(--text-secondary)]">No professors registered yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {professors.map(prof => {
            const count = getSessionCount(prof);
            return (
              <div key={prof.id} className="glass-card p-5 flex flex-col hover:border-sky-aqua-500/30 transition-colors group relative">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-lg text-[var(--text-primary)]">{prof.name}</h3>
                  <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openDialog(prof)}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2.5 rounded-md hover:bg-[var(--bg-card-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                      aria-label="Edit professor"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(prof.id)}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2.5 rounded-md hover:bg-red-500/10 text-[var(--text-secondary)] hover:text-red-400 transition-colors"
                      aria-label="Delete professor"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                <div className="flex flex-col gap-3 mt-1">
                  <span className="text-sm font-medium text-[var(--text-brand-teal)]">{prof.department}</span>
                  
                  <div className="flex flex-col gap-1.5 mt-2">
                    {prof.email && (
                      <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                        <Mail className="w-3.5 h-3.5" />
                        <a href={`mailto:${prof.email}`} className="hover:text-[var(--text-primary)] transition-colors truncate">
                          {prof.email}
                        </a>
                      </div>
                    )}
                    {prof.phone && (
                      <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                        <Phone className="w-3.5 h-3.5" />
                        <a href={`tel:${prof.phone}`} className="hover:text-[var(--text-primary)] transition-colors">
                          {prof.phone}
                        </a>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex flex-col gap-2 mt-3 pt-3 border-t border-[var(--bg-glass-border)]">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase bg-teal-500/10 text-teal-400 border border-teal-500/20">
                        {count} {count === 1 ? 'Session' : 'Sessions'}
                      </span>
                    </div>
                    {count > 0 && (
                      <div className="flex flex-col gap-1 mt-1">
                        {sessions
                          .filter((s) => s.professor === prof.id || s.professor === prof.name)
                          .slice(0, 3)
                          .map((s) => (
                            <div key={s.id} className="text-xs text-[var(--text-secondary)] bg-[var(--bg-primary)] px-2.5 py-1 rounded border border-[var(--bg-glass-border)] flex items-center justify-between">
                              <span className="truncate font-medium text-[var(--text-primary)]">{s.title}</span>
                              <span className="text-[10px] text-[var(--text-muted)] shrink-0 ml-2">{s.dayLabel} {s.startTime}</span>
                            </div>
                          ))}
                        {count > 3 && (
                          <div className="text-[10px] text-[var(--text-muted)] text-right font-medium">+ {count - 3} more</div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <dialog
        ref={dialogRef}
        aria-labelledby="prof-modal-title"
        className="bg-transparent p-0 m-auto rounded-2xl w-full max-w-md backdrop:bg-black/60 backdrop:backdrop-blur-sm open:flex"
      >
        <div className="glass-card w-full flex flex-col relative">
          <div className="flex items-center justify-between p-6 border-b border-[var(--bg-glass-border)]">
            <h2 id="prof-modal-title" className="text-xl font-bold text-[var(--text-primary)]">
              {editingId ? 'Edit Professor' : 'Create Professor'}
            </h2>
            <button type="button" onClick={closeDialog} aria-label="Close modal" className="p-1 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
            {formError && (
              <div className="flex items-center gap-2 p-3 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-xl">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="prof-name-input" className="text-sm font-medium text-[var(--text-secondary)]">Full Name *</label>
              <input
                id="prof-name-input"
                aria-label="Full Name"
                type="text"
                required
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Dr. Sarah Smith"
                className="w-full bg-[var(--bg-card-hover)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-2 text-[var(--text-primary)] focus:outline-none focus:border-sky-aqua-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="prof-dept-input" className="text-sm font-medium text-[var(--text-secondary)]">Department *</label>
              <input
                id="prof-dept-input"
                aria-label="Department"
                type="text"
                required
                value={formData.department}
                onChange={e => setFormData({ ...formData, department: e.target.value })}
                placeholder="e.g. Prosthodontics"
                className="w-full bg-[var(--bg-card-hover)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-2 text-[var(--text-primary)] focus:outline-none focus:border-sky-aqua-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="prof-email-input" className="text-sm font-medium text-[var(--text-secondary)]">Email Address</label>
              <input
                id="prof-email-input"
                aria-label="Email Address"
                type="email"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                placeholder="sarah.smith@denter.edu"
                className="w-full bg-[var(--bg-card-hover)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-2 text-[var(--text-primary)] focus:outline-none focus:border-sky-aqua-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="prof-phone-input" className="text-sm font-medium text-[var(--text-secondary)]">Phone Number</label>
              <input
                id="prof-phone-input"
                aria-label="Phone Number"
                type="tel"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+1 (555) 000-0000"
                className="w-full bg-[var(--bg-card-hover)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-2 text-[var(--text-primary)] focus:outline-none focus:border-sky-aqua-500"
              />
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                type="button"
                onClick={closeDialog}
                className="px-4 py-2 rounded-lg bg-[var(--bg-glass)] text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors border border-[var(--bg-glass-border)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-sky-aqua-500 text-black hover:bg-sky-aqua-400 transition-colors disabled:opacity-50 active:scale-95 flex items-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  'Save Professor'
                )}
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </div>
  );
}
