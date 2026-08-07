import React, { useState, useRef } from 'react';
import { MapPin, Plus, Edit2, Trash2, X, Search, Building, AlertCircle } from 'lucide-react';
import { LocationItem, Session } from '../../types/schedule';

interface LocationsSectionProps {
  locations: LocationItem[];
  sessions: Session[];
  onCreateLocation: (data: Omit<LocationItem, 'id'>) => Promise<LocationItem | void>;
  onUpdateLocation: (id: string, data: Partial<LocationItem>) => Promise<LocationItem | void>;
  onDeleteLocation: (id: string) => Promise<void>;
}

export function LocationsSection({
  locations,
  sessions,
  onCreateLocation,
  onUpdateLocation,
  onDeleteLocation,
}: LocationsSectionProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [formData, setFormData] = useState<Omit<LocationItem, 'id'>>({
    name: '',
    building: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const openDialog = (loc?: LocationItem) => {
    setFormError(null);
    if (loc) {
      setEditingId(loc.id);
      setFormData({
        name: loc.name,
        building: loc.building || '',
      });
    } else {
      setEditingId(null);
      setFormData({
        name: '',
        building: '',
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
      if (editingId) {
        await onUpdateLocation(editingId, formData);
      } else {
        await onCreateLocation(formData);
      }
      closeDialog();
    } catch (err) {
      console.error(err);
      setFormError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await onDeleteLocation(id);
    } catch (err) {
      console.error(err);
    }
  };

  const getSessionCount = (locName: string) => {
    return sessions.filter((s) => s.location === locName).length;
  };

  const filteredLocations = locations.filter((loc) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      loc.name.toLowerCase().includes(query) ||
      (loc.building && loc.building.toLowerCase().includes(query))
    );
  });

  return (
    <div className="space-y-6">
      {/* Top Action & Search Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Locations</h2>
          <span className="px-2.5 py-1 rounded-full bg-[var(--bg-glass)] text-xs font-semibold text-[var(--text-secondary)] border border-[var(--bg-glass-border)]">
            {locations.length}
          </span>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input
              type="text"
              aria-label="Search locations"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search locations..."
              className="w-full bg-[var(--bg-card)] border border-[var(--bg-glass-border)] rounded-xl pl-9 pr-4 py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-sky-aqua-500"
            />
          </div>
          <button
            onClick={() => openDialog()}
            className="flex items-center gap-2 px-5 py-2.5 bg-sky-aqua-500 text-black font-semibold rounded-xl hover:bg-sky-aqua-400 transition-colors active:scale-95 shadow-lg shadow-sky-aqua-500/20 shrink-0"
          >
            <Plus className="w-4 h-4" />
            New Location
          </button>
        </div>
      </div>

      {/* Locations Grid */}
      {filteredLocations.length === 0 ? (
        <div className="glass-card p-12 flex flex-col items-center justify-center text-center gap-3">
          <MapPin className="w-10 h-10 text-[var(--text-muted)] opacity-40" />
          <p className="text-[var(--text-secondary)] font-medium">
            {searchQuery ? 'No locations found matching your search' : 'No locations registered yet'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLocations.map((loc) => {
            const count = getSessionCount(loc.name);
            const assignedSessions = sessions.filter((s) => s.location === loc.name);

            return (
              <div
                key={loc.id}
                className="glass-card p-5 flex flex-col hover:border-sky-aqua-500/30 transition-colors group relative"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-sky-aqua-500/10 border border-sky-aqua-500/20 flex items-center justify-center text-sky-aqua-400 shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-[var(--text-primary)] leading-snug">{loc.name}</h3>
                      {loc.building && (
                        <span className="text-xs text-[var(--text-secondary)] flex items-center gap-1 mt-0.5">
                          <Building className="w-3 h-3 text-[var(--text-muted)]" />
                          {loc.building}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => openDialog(loc)}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2.5 rounded-md hover:bg-[var(--bg-card-hover)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
                      aria-label="Edit location"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(loc.id)}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center p-2.5 rounded-md hover:bg-red-500/10 text-[var(--text-secondary)] hover:text-red-400 transition-colors"
                      aria-label="Delete location"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2 mt-3 pt-3 border-t border-[var(--bg-glass-border)]">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider uppercase bg-sky-aqua-500/10 text-sky-aqua-400 border border-sky-aqua-500/20">
                      {count} {count === 1 ? 'Session' : 'Sessions'}
                    </span>
                  </div>

                  {count > 0 && (
                    <div className="flex flex-col gap-1 mt-1">
                      {assignedSessions.slice(0, 3).map((s) => (
                        <div
                          key={s.id}
                          className="text-xs text-[var(--text-secondary)] bg-[var(--bg-primary)] px-2.5 py-1 rounded border border-[var(--bg-glass-border)] flex items-center justify-between"
                        >
                          <span className="truncate font-medium text-[var(--text-primary)]">{s.title}</span>
                          <span className="text-[10px] text-[var(--text-muted)] shrink-0 ml-2 font-mono">
                            {s.dayLabel} {s.startTime}
                          </span>
                        </div>
                      ))}
                      {count > 3 && (
                        <div className="text-[10px] text-[var(--text-muted)] text-right font-medium">
                          + {count - 3} more
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Location Modal Form */}
      <dialog
        ref={dialogRef}
        aria-labelledby="loc-modal-title"
        className="bg-transparent p-0 m-auto rounded-2xl w-full max-w-md backdrop:bg-black/60 backdrop:backdrop-blur-sm open:flex"
      >
        <div className="glass-card w-full flex flex-col relative">
          <div className="flex items-center justify-between p-6 border-b border-[var(--bg-glass-border)]">
            <h2 id="loc-modal-title" className="text-xl font-bold text-[var(--text-primary)]">
              {editingId ? 'Edit Location' : 'Create Location'}
            </h2>
            <button
              type="button"
              onClick={closeDialog}
              aria-label="Close modal"
              className="p-1 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] transition-colors"
            >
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
              <label htmlFor="loc-name-input" className="text-sm font-medium text-[var(--text-secondary)]">Location Name *</label>
              <input
                id="loc-name-input"
                aria-label="Location Name"
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Amphi A or Labo TP 1"
                className="w-full bg-[var(--bg-card-hover)] border border-[var(--bg-glass-border)] rounded-lg px-3 py-2 text-[var(--text-primary)] focus:outline-none focus:border-sky-aqua-500"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="loc-building-input" className="text-sm font-medium text-[var(--text-secondary)]">Building / Wing</label>
              <input
                id="loc-building-input"
                aria-label="Building or Wing"
                type="text"
                value={formData.building}
                onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                placeholder="e.g. Main Building, Clinical Pavilion"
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
                  'Save Location'
                )}
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </div>
  );
}
