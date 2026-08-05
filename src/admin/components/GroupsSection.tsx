import React, { useState, useRef } from 'react';
import { Users, Plus, Edit2, Trash2, X } from 'lucide-react';
import type { Group } from '../../types/schedule';

interface GroupsSectionProps {
  groups: Group[];
  sessions: Array<{ id: string; title: string; groups: string[]; dayLabel?: string; startTime: string }>;
  onCreateGroup: (data: Omit<Group, 'id'> & { id?: string }) => Promise<void>;
  onUpdateGroup: (id: string, data: Partial<Group>) => Promise<void>;
  onDeleteGroup: (id: string) => Promise<void>;
}

export function GroupsSection({
  groups,
  sessions,
  onCreateGroup,
  onUpdateGroup,
  onDeleteGroup
}: GroupsSectionProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{ id: string; name: string; year: string }>({
    id: '',
    name: '',
    year: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auto-generate ID from name if creating
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    if (!editingId) {
      const generatedId = newName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      setFormData(prev => ({ ...prev, name: newName, id: generatedId }));
    } else {
      setFormData(prev => ({ ...prev, name: newName }));
    }
  };

  const openDialog = (group?: Group) => {
    if (group) {
      setEditingId(group.id);
      setFormData({
        id: group.id,
        name: group.name,
        year: group.year
      });
    } else {
      setEditingId(null);
      setFormData({
        id: '',
        name: '',
        year: ''
      });
    }
    dialogRef.current?.showModal();
  };

  const closeDialog = () => {
    dialogRef.current?.close();
    setEditingId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingId) {
        await onUpdateGroup(editingId, { name: formData.name, year: formData.year });
      } else {
        await onCreateGroup({ id: formData.id, name: formData.name, year: formData.year });
      }
      closeDialog();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (groupId: string) => {
    await onDeleteGroup(groupId);
  };

  const getSessionCount = (groupId: string) => {
    return sessions.filter(s => s.groups.includes(groupId)).length;
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-[var(--bg-glass)] border border-[var(--bg-glass-border)]">
            <Users className="w-5 h-5 text-[var(--text-primary)]" />
          </div>
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Groups</h2>
          <span className="px-2 py-1 rounded-full bg-[var(--bg-glass)] text-xs font-medium text-[var(--text-secondary)] border border-[var(--bg-glass-border)]">
            {groups.length}
          </span>
        </div>
        <button
          onClick={() => openDialog()}
          className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 text-black font-semibold rounded-xl hover:bg-amber-400 transition-colors active:scale-95 shadow-lg shadow-amber-500/20"
        >
          <Plus className="w-4 h-4" />
          New Group
        </button>
      </div>

      {groups.length === 0 ? (
        <div className="glass-card p-8 flex flex-col items-center justify-center text-center gap-3">
          <Users className="w-8 h-8 text-[var(--text-muted)]" />
          <p className="text-[var(--text-secondary)]">No groups defined yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {groups.map(group => {
            const count = getSessionCount(group.id);
            return (
              <div key={group.id} className="glass-card p-5 flex flex-col hover:border-amber-500/30 transition-colors group relative">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-bold text-lg text-[var(--text-primary)]">{group.name}</h3>
                  <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openDialog(group)}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2.5 rounded-md hover:bg-[var(--bg-card-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                      aria-label="Edit group"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(group.id)}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2.5 rounded-md hover:bg-red-500/10 text-[var(--text-secondary)] hover:text-red-400 transition-colors"
                      aria-label="Delete group"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="flex flex-col gap-2 mt-auto">
                  <span className="text-sm text-[var(--text-secondary)]">Year: <span className="text-[var(--text-primary)]">{group.year}</span></span>
                  <div className="flex flex-col gap-2 mt-2 pt-2 border-t border-[var(--bg-glass-border)]">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase bg-amber-500/10 text-amber-500 border border-amber-500/20">
                        {count} {count === 1 ? 'Session' : 'Sessions'}
                      </span>
                    </div>
                    {count > 0 && (
                      <div className="flex flex-col gap-1 mt-1">
                        {sessions
                          .filter((s) => s.groups.includes(group.id))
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
        aria-labelledby="group-modal-title"
        className="bg-transparent p-0 m-auto rounded-2xl w-full max-w-md backdrop:bg-black/60 backdrop:backdrop-blur-sm open:flex"
      >
        <div className="glass-card w-full flex flex-col relative">
          <div className="flex items-center justify-between p-6 border-b border-[var(--bg-glass-border)]">
            <h2 id="group-modal-title" className="text-xl font-bold text-[var(--text-primary)]">
              {editingId ? 'Edit Group' : 'Create Group'}
            </h2>
            <button type="button" onClick={closeDialog} aria-label="Close modal" className="p-1 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors">
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="group-name-input" className="text-sm font-medium text-[var(--text-secondary)]">Group Name *</label>
              <input
                id="group-name-input"
                aria-label="Group Name"
                type="text"
                required
                value={formData.name}
                onChange={handleNameChange}
                placeholder="e.g. Group A"
                className="w-full bg-[var(--bg-card-hover)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-2 text-[var(--text-primary)] focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="group-id-input" className="text-sm font-medium text-[var(--text-secondary)]">Group ID</label>
              <input
                id="group-id-input"
                aria-label="Group ID"
                type="text"
                readOnly
                value={formData.id}
                placeholder="Auto-generated"
                className="w-full bg-[var(--bg-card)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-2 text-[var(--text-muted)] cursor-not-allowed font-mono text-sm"
              />
              <span className="text-xs text-[var(--text-muted)] mt-1">Used internally to link sessions.</span>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="group-year-input" className="text-sm font-medium text-[var(--text-secondary)]">Year *</label>
              <input
                id="group-year-input"
                aria-label="Year"
                type="text"
                required
                value={formData.year}
                onChange={e => setFormData({ ...formData, year: e.target.value })}
                placeholder="e.g. 1st Year"
                className="w-full bg-[var(--bg-card-hover)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-2 text-[var(--text-primary)] focus:outline-none focus:border-amber-500"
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
                className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-amber-500 text-black hover:bg-amber-400 transition-colors disabled:opacity-50 active:scale-95"
              >
                {isSubmitting ? 'Saving...' : 'Save Group'}
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </div>
  );
}
