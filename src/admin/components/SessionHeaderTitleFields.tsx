import React from 'react';
import { getTodayIso, getIsoOffset } from './sessionFormHelpers';

interface SessionHeaderTitleFieldsProps {
  title: string;
  onChangeTitle: (val: string) => void;
  code: string;
  date: string;
  dayLabel: string;
  onSelectDate: (val: string) => void;
  inputClass: (field: string) => string;
  titleError?: string;
  dateError?: string;
}

export const SessionHeaderTitleFields: React.FC<SessionHeaderTitleFieldsProps> = ({
  title,
  onChangeTitle,
  code,
  date,
  dayLabel,
  onSelectDate,
  inputClass,
  titleError,
  dateError,
}) => {
  return (
    <>
      <div className="space-y-2 md:col-span-2">
        <label htmlFor="session-title-input" className="text-sm font-medium text-[var(--text-secondary)] font-sans">Title *</label>
        <input
          id="session-title-input"
          aria-label="Session Title"
          type="text"
          value={title}
          onChange={(e) => onChangeTitle(e.target.value)}
          className={inputClass('title')}
          placeholder="e.g., Introduction to Endodontics"
        />
        {titleError && <p className="text-red-500 text-xs mt-1">{titleError}</p>}
      </div>

      <div className="space-y-2">
        <label htmlFor="session-code-input" className="text-sm font-medium text-[var(--text-secondary)] font-sans">Session Code</label>
        <input
          id="session-code-input"
          aria-label="Session Code"
          type="text"
          readOnly
          value={code}
          className="w-full bg-[var(--bg-card)] border border-[var(--bg-glass-border)] rounded-xl px-3.5 py-2.5 text-[var(--text-muted)] cursor-not-allowed font-sans text-sm"
        />
        <span className="text-xs text-[var(--text-muted)] block">Collision-free SQL UUID generated automatically.</span>
      </div>

      <div className="space-y-2">
        <label htmlFor="session-date-input" className="text-sm font-medium text-[var(--text-secondary)] font-sans">Date *</label>

        <input
          id="session-date-input"
          aria-label="Session Date"
          type="date"
          value={date}
          onChange={(e) => onSelectDate(e.target.value)}
          className={`${inputClass('date')} font-mono`}
        />

        {/* Quick Presets */}
        <div className="flex items-center gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => onSelectDate(getTodayIso())}
            className={`px-2.5 py-1 text-xs rounded-lg border transition-colors ${
              date === getTodayIso()
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/40 font-semibold'
                : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--bg-glass-border)] hover:bg-[var(--bg-card-hover)]'
            }`}
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => onSelectDate(getIsoOffset(1))}
            className={`px-2.5 py-1 text-xs rounded-lg border transition-colors ${
              date === getIsoOffset(1)
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/40 font-semibold'
                : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--bg-glass-border)] hover:bg-[var(--bg-card-hover)]'
            }`}
          >
            Tomorrow
          </button>
          <button
            type="button"
            onClick={() => onSelectDate(getIsoOffset(2))}
            className={`px-2.5 py-1 text-xs rounded-lg border transition-colors ${
              date === getIsoOffset(2)
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/40 font-semibold'
                : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border-[var(--bg-glass-border)] hover:bg-[var(--bg-card-hover)]'
            }`}
          >
            +2 Days
          </button>
        </div>

        <div className="text-xs text-[var(--text-muted)] flex items-center justify-between pt-1 px-1">
          <span>Display Label:</span>
          <span className="font-semibold text-amber-500">{dayLabel || 'None'}</span>
        </div>

        {dateError && <p className="text-red-500 text-xs mt-1">{dateError}</p>}
      </div>
    </>
  );
};
