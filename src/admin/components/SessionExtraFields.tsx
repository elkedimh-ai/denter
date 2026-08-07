import React from 'react';

interface SessionExtraFieldsProps {
  groups: { id: string; name: string }[];
  selectedGroups: string[];
  onToggleGroup: (id: string) => void;
  description: string;
  onChangeDescription: (val: string) => void;
  materialsNeeded: string;
  onChangeMaterials: (val: string) => void;
  status: string;
  onChangeStatus: (val: string) => void;
  isHero: boolean;
  onChangeHero: (val: boolean) => void;
  isCrucial: boolean;
  onChangeCrucial: (val: boolean) => void;
  inputClass: (field: string) => string;
  groupsError?: string;
}

export const SessionExtraFields: React.FC<SessionExtraFieldsProps> = ({
  groups,
  selectedGroups,
  onToggleGroup,
  description,
  onChangeDescription,
  materialsNeeded,
  onChangeMaterials,
  status,
  onChangeStatus,
  isHero,
  onChangeHero,
  isCrucial,
  onChangeCrucial,
  inputClass,
  groupsError,
}) => {
  const groupSet = new Set(selectedGroups);
  const allGroupIds = groups.map((g) => g.id);
  const isAllGroupsSelected =
    allGroupIds.length > 0 && allGroupIds.every((id) => groupSet.has(id));

  return (
    <>
      <div className="space-y-2 md:col-span-2">
        <span className="text-sm font-medium text-[var(--text-secondary)] font-sans block">Groups *</span>
        <div className="flex flex-wrap gap-2">
          {/* Master "All Groups (Whole Promotion)" Toggle */}
          <button
            type="button"
            onClick={() => onToggleGroup('all')}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all border ${
              isAllGroupsSelected
                ? 'pill-group border-transparent font-bold shadow-sm'
                : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--bg-glass-border)] hover:bg-[var(--bg-card-hover)]'
            }`}
          >
            All Groups (Whole Promotion)
          </button>

          {/* Individual Group Toggles */}
          {groups.map((group) => {
            const isSelected = groupSet.has(group.id);
            const isDisabled = isAllGroupsSelected;

            return (
              <button
                key={group.id}
                type="button"
                disabled={isDisabled}
                onClick={() => onToggleGroup(group.id)}
                title={isDisabled ? 'All groups are currently selected' : undefined}
                className={`px-3 py-1.5 rounded-lg text-sm transition-all border ${
                  isDisabled
                    ? 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--bg-glass-border)] opacity-40 cursor-not-allowed'
                    : isSelected
                    ? 'pill-group border-transparent font-medium'
                    : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--bg-glass-border)] hover:bg-[var(--bg-card-hover)]'
                }`}
              >
                {group.name}
              </button>
            );
          })}
        </div>
        {isAllGroupsSelected && (
          <p className="text-xs text-[var(--text-muted)] mt-1 font-mono">
            ℹ️ "All Groups" includes every academic group. Click "All Groups" to unselect and choose individual groups.
          </p>
        )}
        {groupsError && <p className="text-red-500 text-xs mt-1">{groupsError}</p>}
      </div>

      <div className="space-y-2 md:col-span-2">
        <label htmlFor="session-desc-textarea" className="text-sm font-medium text-[var(--text-secondary)] font-sans">Description</label>
        <textarea
          id="session-desc-textarea"
          aria-label="Description"
          value={description}
          onChange={(e) => onChangeDescription(e.target.value)}
          className={`${inputClass('description')} min-h-[80px] resize-y`}
          placeholder="Session description..."
        />
      </div>

      <div className="space-y-2 md:col-span-2">
        <label htmlFor="session-materials-textarea" className="text-sm font-medium text-[var(--text-secondary)] font-sans">Materials Needed (Optional)</label>
        <textarea
          id="session-materials-textarea"
          aria-label="Materials Needed"
          value={materialsNeeded}
          onChange={(e) => onChangeMaterials(e.target.value)}
          className={`${inputClass('materialsNeeded')} min-h-[60px] resize-y`}
          placeholder="e.g., Articulator, wax..."
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="session-status-select" className="text-sm font-medium text-[var(--text-secondary)] font-sans">Status</label>
        <select
          id="session-status-select"
          aria-label="Status"
          value={status}
          onChange={(e) => onChangeStatus(e.target.value)}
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
            checked={isHero}
            onChange={(e) => onChangeHero(e.target.checked)}
            className="sr-only"
          />
          <div className={`w-10 h-5 rounded-full transition-colors flex items-center px-1 ${isHero ? 'bg-sky-aqua-500' : 'bg-[var(--bg-card)] border border-[var(--bg-glass-border)]'}`}>
            <div className={`w-3 h-3 rounded-full bg-white transition-transform ${isHero ? 'translate-x-5' : 'translate-x-0'}`} />
          </div>
          <span className="text-sm font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">Hero Session</span>
        </label>

        <label className="flex items-center gap-3 cursor-pointer group">
          <input
            type="checkbox"
            aria-label="Crucial Session"
            checked={isCrucial}
            onChange={(e) => onChangeCrucial(e.target.checked)}
            className="sr-only"
          />
          <div className={`w-10 h-5 rounded-full transition-colors flex items-center px-1 ${isCrucial ? 'bg-red-500' : 'bg-[var(--bg-card)] border border-[var(--bg-glass-border)]'}`}>
            <div className={`w-3 h-3 rounded-full bg-white transition-transform ${isCrucial ? 'translate-x-5' : 'translate-x-0'}`} />
          </div>
          <span className="text-sm font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">Crucial Session</span>
        </label>
      </div>
    </>
  );
};
