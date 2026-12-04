import { useSwipe } from '../hooks/useSwipe';
import {
  WEEKDAYS,
  WEEKDAY_SHORT,
  addDays,
  addMonths,
  formatMonthYear,
  isSameDay,
  isSameMonth,
  monthGrid,
  startOfWeek,
  weekDates,
} from '../lib/date';

interface Props {
  selected: Date;
  today: Date;
  viewMonth: Date;
  expanded: boolean;
  onSelect: (d: Date) => void;
  onViewMonthChange: (d: Date) => void;
  onToggleExpanded: () => void;
  onToday: () => void;
}

function TodayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[26px] w-[26px]" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round">
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4" />
      <circle cx="9" cy="14" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function MonthCalendar({
  selected,
  today,
  viewMonth,
  expanded,
  onSelect,
  onViewMonthChange,
  onToggleExpanded,
  onToday,
}: Props) {
  const swipe = useSwipe((dir) => {
    const step = dir === 'left' ? 1 : -1;
    if (expanded) onViewMonthChange(addMonths(viewMonth, step));
    else onSelect(addDays(selected, step * 7));
  });

  const selectedWeekStart = startOfWeek(selected);
  const rows = expanded ? monthGrid(viewMonth) : [weekDates(selected)];
  const label = formatMonthYear(expanded ? viewMonth : selected);

  return (
    <section className="shrink-0 bg-white">
      <div className="flex items-center justify-between px-5 pb-2 pt-3">
        <button
          type="button"
          onClick={onToggleExpanded}
          className="flex items-center gap-2 text-[21px] font-semibold tracking-[-0.01em] text-[#1F2937]"
          aria-expanded={expanded}
          aria-label={`${label}, ${expanded ? 'collapse' : 'expand'} calendar`}
        >
          {label}
          <svg
            viewBox="0 0 12 8"
            className={`h-[9px] w-[13px] text-[#8A99B4] transition-transform duration-200 ${expanded ? '' : 'rotate-180'}`}
          >
            <path d="M6 0.5 11.5 7.5H0.5Z" fill="currentColor" />
          </svg>
        </button>
        <button
          type="button"
          onClick={onToday}
          aria-label="Jump to today"
          className="-mr-1 flex h-10 w-10 items-center justify-center rounded-full text-[#1F2937] active:bg-gray-100"
        >
          <TodayIcon />
        </button>
      </div>

      <div className="border-t border-[#E5E7EB]" />

      <div className="touch-pan-y select-none px-2 pb-1 pt-2" {...swipe}>
        <div className="grid grid-cols-7 pb-1.5">
          {WEEKDAYS.map((d) => (
            <div
              key={d}
              className={`text-center text-[15px] ${d === 'sat' || d === 'sun' ? 'text-[#4B5563]' : 'text-[#1F2937]'}`}
            >
              {WEEKDAY_SHORT[d]}
            </div>
          ))}
        </div>

        {rows.map((week) => {
          const isActiveWeek = isSameDay(startOfWeek(week[0]), selectedWeekStart);
          return (
            <div
              key={week[0].toDateString()}
              className={`relative mb-[3px] grid h-[33px] grid-cols-7 rounded-full ${isActiveWeek ? 'bg-[#F5F7FA]' : ''}`}
            >
              {week.map((day) => {
                const isSelected = isSameDay(day, selected);
                const isToday = isSameDay(day, today);
                const inMonth = !expanded || isSameMonth(day, viewMonth);
                let circle = '';
                let text = inMonth ? 'text-[#1F2937]' : 'text-[#9CA3AF]';
                if (isSelected) {
                  circle = 'bg-[#1870E8]';
                  text = 'font-semibold text-white';
                } else if (isToday) {
                  circle = 'bg-[#F7D4D4]';
                  text = 'text-[#D9534F]';
                }
                return (
                  <button
                    key={day.toDateString()}
                    type="button"
                    onClick={() => onSelect(day)}
                    className="flex items-center justify-center"
                    aria-label={day.toDateString()}
                    aria-pressed={isSelected}
                  >
                    <span
                      className={`flex h-[30px] w-[30px] items-center justify-center rounded-full text-[16px] tabular-nums ${circle} ${text}`}
                    >
                      {day.getDate()}
                    </span>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onToggleExpanded}
        aria-label={expanded ? 'Collapse calendar' : 'Expand calendar'}
        className="flex w-full justify-center pb-1.5 pt-0.5"
      >
        <span className="h-[4px] w-[38px] rounded-full bg-[#E3E6EB]" />
      </button>
    </section>
  );
}
