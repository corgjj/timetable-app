import { School } from 'lucide-react';
import type { ResolvedEntry, TimetableData } from '../types';
import { WEEKDAY_SHORT, isSameDay, toKey, weekDates, weekdayOf } from '../lib/date';
import { PERIODS, resolveDay } from '../lib/schedule';
import { THEMES } from '../lib/theme';
import { formatTime } from '../lib/time';

interface Props {
  data: TimetableData;
  selected: Date;
  today: Date;
  onOpenDay: (d: Date) => void;
  onEdit: (d: Date, item: ResolvedEntry) => void;
}

/** "Calendar" tab: the whole selected week at a glance (Mon–Fri, plus weekend days that have classes). */
export function WeekOverview({ data, selected, today, onOpenDay, onEdit }: Props) {
  const days = weekDates(selected)
    .map((d) => ({ date: d, items: resolveDay(data, toKey(d)) }))
    .filter(({ date, items }, i) => i < 5 || items.length > 0 || isSameDay(date, selected));

  return (
    <div className="min-h-0 flex-1 overflow-auto overscroll-contain border-t border-[#E5E7EB] bg-white">
      <div className="grid min-w-full" style={{ gridTemplateColumns: `44px repeat(${days.length}, minmax(62px, 1fr))` }}>
        {/* Column headers */}
        <div className="sticky top-0 z-10 border-b border-[#E5E7EB] bg-white" />
        {days.map(({ date }) => {
          const isSel = isSameDay(date, selected);
          const isToday = isSameDay(date, today);
          return (
            <button
              key={date.toDateString()}
              type="button"
              onClick={() => onOpenDay(date)}
              className="sticky top-0 z-10 flex flex-col items-center border-b border-[#E5E7EB] bg-white py-2"
            >
              <span className="text-[12px] text-[#6B7280]">{WEEKDAY_SHORT[weekdayOf(date)]}</span>
              <span
                className={`mt-0.5 flex h-7 w-7 items-center justify-center rounded-full text-[14px] ${
                  isSel ? 'bg-[#1870E8] font-semibold text-white' : isToday ? 'bg-[#F7D4D4] text-[#D9534F]' : 'text-[#1F2937]'
                }`}
              >
                {date.getDate()}
              </span>
            </button>
          );
        })}

        {/* Period rows */}
        {PERIODS.map((p) => (
          <div key={String(p)} className="contents">
            <div className="flex flex-col items-center justify-center border-b border-[#F0F1F4] py-1.5">
              {p === 'homeroom' ? (
                <School className="h-[18px] w-[18px] text-[#4B5563]" />
              ) : (
                <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[#ECEFF3] text-[12px] font-medium text-[#4B5563]">
                  {p}
                </span>
              )}
              <span className="mt-0.5 text-[9px] text-[#9CA3AF]">{formatTime(data.bellSchedule[p].start)}</span>
            </div>
            {days.map(({ date, items }) => {
              const here = items.filter((it) => it.entry.period === p);
              return (
                <div key={date.toDateString()} className="flex flex-col gap-1 border-b border-l border-[#F0F1F4] p-1">
                  {here.map((it) => {
                    const t = THEMES[it.entry.theme];
                    return (
                      <button
                        key={it.entry.id}
                        type="button"
                        onClick={() => onEdit(date, it)}
                        className="relative min-h-[44px] rounded-lg border px-1.5 py-1 text-left active:scale-[0.98]"
                        style={{ backgroundColor: t.bg, borderColor: t.border }}
                      >
                        <span className="line-clamp-3 text-[11px] font-semibold leading-[13px] text-[#111827] [overflow-wrap:anywhere]" style={p === 'homeroom' ? { color: t.accent } : undefined}>
                          {it.entry.period === 'homeroom' && it.entry.subject === 'Homeroom' ? 'HR' : it.entry.subject}
                        </span>
                        {it.entry.room && <span className="block truncate text-[10px] leading-[12px] text-[#4B5563]">{it.entry.room}</span>}
                        {it.entry.taskCount > 0 && (
                          <span className="absolute right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-rose-500" aria-label={`${it.entry.taskCount} tasks`} />
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <p className="px-4 py-3 text-center text-[12px] text-[#9CA3AF]">Tap a class to edit · tap a date to open that day</p>
    </div>
  );
}
