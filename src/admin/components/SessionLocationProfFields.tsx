import React from 'react';
import { MapPin, UserPlus } from 'lucide-react';
import { Professor, LocationItem } from '../../types/schedule';
import { SearchableCombobox } from './SearchableCombobox';

interface LocationFieldGroupProps {
  locations: LocationItem[];
  locationValue: string;
  onChangeLocation: (val: string) => void;
  onCreateLocation?: (data: Omit<LocationItem, 'id'>) => Promise<LocationItem | void>;
  showNewLocInput: boolean;
  setShowNewLocInput: (val: boolean) => void;
  newLocName: string;
  setNewLocName: (val: string) => void;
  newLocBuilding: string;
  setNewLocBuilding: (val: string) => void;
  isCreatingLoc: boolean;
  handleQuickCreateLoc: () => void;
  hasError: boolean;
  errorMessage?: string;
}

export const LocationFieldGroup: React.FC<LocationFieldGroupProps> = ({
  locations,
  locationValue,
  onChangeLocation,
  onCreateLocation,
  showNewLocInput,
  setShowNewLocInput,
  newLocName,
  setNewLocName,
  newLocBuilding,
  setNewLocBuilding,
  isCreatingLoc,
  handleQuickCreateLoc,
  hasError,
  errorMessage,
}) => {
  return (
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
          value={locationValue}
          onChange={onChangeLocation}
          options={locations.map((l) => ({
            id: l.id,
            label: l.name,
            sublabel: l.building || undefined,
          }))}
          placeholder="Select or search location..."
          searchPlaceholder="Search locations..."
          onQuickAdd={onCreateLocation ? () => setShowNewLocInput(true) : undefined}
          quickAddLabel="+ Add New Location"
          hasError={hasError}
        />
      )}
      {hasError && errorMessage && (
        <p className="text-red-500 text-xs mt-1">{errorMessage}</p>
      )}
    </div>
  );
};

interface ProfessorFieldGroupProps {
  professors: Professor[];
  professorValue: string;
  onChangeProfessor: (val: string) => void;
  onCreateProfessor?: (data: Omit<Professor, 'id'>) => Promise<Professor | void>;
  showNewProfInput: boolean;
  setShowNewProfInput: (val: boolean) => void;
  newProfName: string;
  setNewProfName: (val: string) => void;
  newProfDept: string;
  setNewProfDept: (val: string) => void;
  isCreatingProf: boolean;
  handleQuickCreateProf: () => void;
  hasError: boolean;
  errorMessage?: string;
}

export const ProfessorFieldGroup: React.FC<ProfessorFieldGroupProps> = ({
  professors,
  professorValue,
  onChangeProfessor,
  onCreateProfessor,
  showNewProfInput,
  setShowNewProfInput,
  newProfName,
  setNewProfName,
  newProfDept,
  setNewProfDept,
  isCreatingProf,
  handleQuickCreateProf,
  hasError,
  errorMessage,
}) => {
  return (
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
          value={professorValue}
          onChange={onChangeProfessor}
          options={professors.map((p) => ({
            id: p.id,
            label: p.name,
            sublabel: p.department,
          }))}
          placeholder="Select or search professor..."
          searchPlaceholder="Search professors..."
          onQuickAdd={onCreateProfessor ? () => setShowNewProfInput(true) : undefined}
          quickAddLabel="+ Add New Professor"
          hasError={hasError}
        />
      )}
      {hasError && errorMessage && (
        <p className="text-red-500 text-xs mt-1">{errorMessage}</p>
      )}
    </div>
  );
};
