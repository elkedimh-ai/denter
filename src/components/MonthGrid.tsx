import { SessionType } from '../types/schedule';

export interface MonthCell {
  day: number;
  isCurrentMonth: boolean;
  date: Date;
}

export interface MonthGridProps {
  weekdays: string[];
  monthCells: MonthCell[];
  sessionsByDate: Map<string, Set<SessionType>>;
  selectedDate: Date;
  setSelectedDate: (date: Date) => void;
  setViewMode: (mode: 'daily' | 'monthly') => void;
  getTypeDotClass: (type: SessionType) => string;
  isSameDay: (a: Date, b: Date) => boolean;
}

export function MonthGrid({
  weekdays,
  monthCells,
  sessionsByDate,
  selectedDate,
  setSelectedDate,
  setViewMode,
  getTypeDotClass,
  isSameDay,
}: MonthGridProps) {
  const today = new Date();

  return (
    <div className="w-full">
      <div className="grid grid-cols-7 gap-1 mb-2">
        {weekdays.map((day) => (
          <div key={day} className="text-center text-[10px] font-mono font-bold uppercase tracking-wider text-[var(--text-muted)] py-1">
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {monthCells.map((cell) => {
          const dateKey = `${cell.date.getFullYear()}-${cell.date.getMonth()}-${cell.date.getDate()}`;
          const typesPresent = sessionsByDate.get(dateKey) ? Array.from(sessionsByDate.get(dateKey)!).slice(0, 4) : [];
          const isSelected = isSameDay(cell.date, selectedDate);
          const isToday = isSameDay(cell.date, today);
          const isPast = cell.date < new Date(today.getFullYear(), today.getMonth(), today.getDate());

          let bgClass = 'bg-[var(--bg-card)]';
          let textClass = 'text-[var(--text-primary)]';
          let borderClass = 'border border-[var(--bg-glass-border)]';
          let opacityClass = 'opacity-100';

          if (!cell.isCurrentMonth) {
            opacityClass = 'opacity-20';
          } else if (isPast && !isSelected) {
            opacityClass = 'opacity-40';
          }

          if (isSelected) {
            bgClass = 'bg-sky-aqua-500';
            textClass = 'text-black';
            borderClass = 'border-transparent';
          } else if (isToday) {
            borderClass = 'ring-2 ring-sky-aqua-500 ring-inset';
            bgClass = 'bg-[var(--bg-card-hover)]';
          }

          return (
            <button
              key={dateKey}
              onClick={() => {
                setSelectedDate(cell.date);
                setViewMode('daily');
              }}
              aria-label={cell.date.toLocaleDateString()}
              className={`min-h-[52px] sm:min-h-[64px] rounded-lg p-1 flex flex-col items-center pt-2 transition-colors ${bgClass} ${textClass} ${borderClass} ${opacityClass} hover:bg-[var(--bg-card-hover)] ${isSelected ? 'hover:bg-sky-aqua-400' : ''}`}
            >
              <span className="text-xs font-semibold">{cell.day}</span>
              <div className="flex gap-0.5 justify-center mt-1">
                {typesPresent.map((type) => (
                  <div key={type} className={`w-1.5 h-1.5 rounded-full ${getTypeDotClass(type)}`} />
                ))}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
