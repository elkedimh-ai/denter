import React, { useEffect, useRef } from 'react';
import { X, Calendar, AlertCircle } from 'lucide-react';
import { Session, Professor, LocationItem } from '../../types/schedule';
import { LocationFieldGroup, ProfessorFieldGroup } from './SessionLocationProfFields';
import { SessionTypeSelect, SessionTimeInputs } from './SessionTypeTimeFields';
import { SessionExtraFields } from './SessionExtraFields';
import { SessionHeaderTitleFields } from './SessionHeaderTitleFields';
import { generateSessionCode } from './sessionFormHelpers';
import { useSessionForm } from './useSessionForm';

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

  const {
    formData,
    setFormData,
    errors,
    setErrors,
    isSubmitting,
    formError,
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
  } = useSessionForm({
    onClose,
    onSubmit,
    editingSession,
    professors,
    locations,
    onCreateProfessor,
    onCreateLocation,
  });

  useEffect(() => {
    if (isOpen) {
      dialogRef.current?.showModal();
      document.body.style.overflow = 'hidden';
    } else {
      dialogRef.current?.close();
      document.body.style.overflow = '';
    }
  }, [isOpen]);

  const inputClass = (field: string) => 
    `w-full bg-[var(--bg-card)] border ${errors[field] ? 'border-red-500' : 'border-[var(--bg-glass-border)]'} rounded-xl px-4 py-2 text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-aqua-500 transition-all`;

  return (
    <dialog 
      ref={dialogRef}
      aria-labelledby="session-modal-title"
      className="backdrop:bg-black/60 backdrop:backdrop-blur-sm bg-transparent w-full max-w-2xl m-auto p-4 rounded-2xl"
      onCancel={onClose}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
    >
      <div className="bg-[var(--bg-primary)] border border-[var(--bg-glass-border)] rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-6 border-b border-[var(--bg-glass-border)] flex items-center justify-between bg-[var(--bg-card)]">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-sky-aqua-500/10 text-sky-aqua-400 rounded-lg">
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
          {formError && (
            <div className="flex items-center gap-2 p-3 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SessionHeaderTitleFields
              title={formData.title}
              onChangeTitle={(val) => handleChange('title', val)}
              code={formData.code || generateSessionCode()}
              date={formData.date || ''}
              dayLabel={formData.dayLabel || ''}
              onSelectDate={handleDateSelect}
              inputClass={inputClass}
              titleError={errors.title}
              dateError={errors.date}
            />

            <SessionTypeSelect
              selectedType={formData.type}
              onChangeType={(type) => handleChange('type', type)}
            />

            <SessionTimeInputs
              startTime={formData.startTime}
              endTime={formData.endTime}
              onChangeStartTime={(val) => handleChange('startTime', val)}
              onChangeEndTime={(val) => handleChange('endTime', val)}
              inputClass={inputClass}
              startTimeError={errors.startTime}
              endTimeError={errors.endTime}
            />

            <LocationFieldGroup
              locations={locations}
              locationValue={formData.locationId || formData.location || ''}
              onChangeLocation={(val) => {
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
              onCreateLocation={onCreateLocation}
              showNewLocInput={showNewLocInput}
              setShowNewLocInput={setShowNewLocInput}
              newLocName={newLocName}
              setNewLocName={setNewLocName}
              newLocBuilding={newLocBuilding}
              setNewLocBuilding={setNewLocBuilding}
              isCreatingLoc={isCreatingLoc}
              handleQuickCreateLoc={handleQuickCreateLoc}
              hasError={Boolean(errors.locationId || errors.location)}
              errorMessage={errors.locationId || errors.location}
            />

            <ProfessorFieldGroup
              professors={professors}
              professorValue={formData.professorId || formData.professor || ''}
              onChangeProfessor={(val) => {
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
              onCreateProfessor={onCreateProfessor}
              showNewProfInput={showNewProfInput}
              setShowNewProfInput={setShowNewProfInput}
              newProfName={newProfName}
              setNewProfName={setNewProfName}
              newProfDept={newProfDept}
              setNewProfDept={setNewProfDept}
              isCreatingProf={isCreatingProf}
              handleQuickCreateProf={handleQuickCreateProf}
              hasError={Boolean(errors.professorId || errors.professor)}
              errorMessage={errors.professorId || errors.professor}
            />

            <SessionExtraFields
              groups={groups}
              selectedGroups={formData.groups}
              onToggleGroup={(id) => toggleGroup(id, groups.map((g) => g.id))}
              description={formData.description}
              onChangeDescription={(val) => handleChange('description', val)}
              materialsNeeded={formData.materialsNeeded || ''}
              onChangeMaterials={(val) => handleChange('materialsNeeded', val)}
              status={formData.status}
              onChangeStatus={(val) => handleChange('status', val)}
              isHero={formData.isHero || false}
              onChangeHero={(val) => handleChange('isHero', val)}
              isCrucial={formData.isCrucial || false}
              onChangeCrucial={(val) => handleChange('isCrucial', val)}
              inputClass={inputClass}
              groupsError={errors.groups}
            />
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
            className="px-6 py-2.5 rounded-xl text-sm font-semibold bg-sky-aqua-500 text-black hover:bg-sky-aqua-400 transition-colors disabled:opacity-50 active:scale-95 flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              'Save Session'
            )}
          </button>
        </div>
      </div>
    </dialog>
  );
};
