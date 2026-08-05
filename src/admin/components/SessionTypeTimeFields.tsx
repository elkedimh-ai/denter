import React from 'react';
import { SessionType } from '../../types/schedule';

interface SessionTypeSelectProps {
  selectedType: SessionType;
  onChangeType: (type: SessionType) => void;
}

export const SessionTypeSelect: React.FC<SessionTypeSelectProps> = ({
  selectedType,
  onChangeType,
}) => {
  return (
    <div className="space-y-2 md:col-span-2">
      <span className="text-sm font-medium text-[var(--text-secondary)] font-sans block">Type *</span>
      <div className="flex flex-wrap gap-2">
        {(['lecture', 'td', 'tp', 'exam'] as SessionType[]).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => onChangeType(type)}
            className={`px-4 py-2 rounded-xl text-sm font-medium capitalize transition-all border
              ${selectedType === type 
                ? 'pill-' + type + ' border-transparent' 
                : 'bg-[var(--bg-card)] text-[var(--text-muted)] border-[var(--bg-glass-border)] hover:bg-[var(--bg-card-hover)]'
              }`}
          >
            {type}
          </button>
        ))}
      </div>
    </div>
  );
};

interface SessionTimeInputsProps {
  startTime: string;
  endTime: string;
  onChangeStartTime: (val: string) => void;
  onChangeEndTime: (val: string) => void;
  inputClass: (field: string) => string;
  startTimeError?: string;
  endTimeError?: string;
}

export const SessionTimeInputs: React.FC<SessionTimeInputsProps> = ({
  startTime,
  endTime,
  onChangeStartTime,
  onChangeEndTime,
  inputClass,
  startTimeError,
  endTimeError,
}) => {
  return (
    <>
      <div className="space-y-2">
        <label htmlFor="session-start-time-input" className="text-sm font-medium text-[var(--text-secondary)] font-sans">Start Time *</label>
        <input
          id="session-start-time-input"
          aria-label="Start Time"
          type="time"
          value={startTime}
          onChange={(e) => onChangeStartTime(e.target.value)}
          className={`${inputClass('startTime')} font-mono`}
        />
        {startTimeError && <p className="text-red-500 text-xs mt-1">{startTimeError}</p>}
      </div>

      <div className="space-y-2">
        <label htmlFor="session-end-time-input" className="text-sm font-medium text-[var(--text-secondary)] font-sans">End Time *</label>
        <input
          id="session-end-time-input"
          aria-label="End Time"
          type="time"
          value={endTime}
          onChange={(e) => onChangeEndTime(e.target.value)}
          className={`${inputClass('endTime')} font-mono`}
        />
        {endTimeError && <p className="text-red-500 text-xs mt-1">{endTimeError}</p>}
      </div>
    </>
  );
};
