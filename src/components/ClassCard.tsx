import { CalendarClock, Plus, School } from 'lucide-react';
import type { PeriodId, ResolvedEntry } from '../types';
import { THEMES } from '../lib/theme';
import { formatRange } from '../lib/time';

export function PeriodGutter({ period }: { period: PeriodId }) {
  return (
    <div className="flex w-14 shrink-0 items-center justify-center">
      {period === 'homeroom' ? (
        <School className="h-[22px] w-[22px] text-[#4B5563]" strokeWidth={1.9} aria-label="Homeroom" />
      ) : (
        <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-[#ECEFF3] text-[13px] font-medium text-[#4B5563]">
          {period}
        </span>
      )}
    </div>
  );
}

export function TaskBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="flex items-center gap-1 rounded-md border border-gray-200 bg-white/90 px-1.5 py-0.5 text-xs leading-none text-rose-500">
      <CalendarClock className="h-[14px] w-[14px]" strokeWidth={2} />
      {count}
    </span>
  );
}

interface CardProps {
  item: ResolvedEntry;
  highlighted?: boolean;
  onClick: () => void;
}

export function ClassRow({ item, highlighted, onClick }: CardProps) {
  const { entry } = item;
  const theme = THEMES[entry.theme];
  const isHomeroom = entry.period === 'homeroom';

  return (
    <div className="flex items-stretch border-b border-[#E5E7EB]" data-entry-id={entry.id}>
      <PeriodGutter period={entry.period} />
      <button
        type="button"
        onClick={onClick}
        style={{ backgroundColor: theme.bg, borderColor: theme.border }}
        className={`relative my-1.5 mr-3 min-w-0 flex-1 rounded-xl border px-4 text-left transition-[transform,box-shadow] active:scale-[0.99] ${
          isHomeroom ? 'py-2.5' : 'py-3'
        } ${highlighted ? 'animate-flash ring-2 ring-[#1870E8] ring-offset-1' : ''}`}
      >
        {isHomeroom ? (
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-[16px] font-semibold" style={{ color: theme.accent }}>
              {entry.subject || 'Homeroom'}
            </span>
            <TaskBadge count={entry.taskCount} />
          </div>
        ) : (
          <>
            <div className="absolute right-3 top-3">
              <TaskBadge count={entry.taskCount} />
            </div>
            <p className="pr-12 text-[14px] font-medium leading-[21px] text-[#374151]">
              {formatRange(item.start, item.end)}
            </p>
            <p className="mt-1 text-[16px] font-semibold leading-[22px] text-[#111827] [overflow-wrap:anywhere]">
              {entry.subject || 'Untitled class'}
            </p>
            {entry.program && <p className="mt-0.5 text-[14px] leading-[21px] text-[#374151]">{entry.program}</p>}
            {entry.room && <p className="mt-0.5 text-[14px] leading-[21px] text-[#374151]">{entry.room}</p>}
            {entry.teacher && <p className="mt-0.5 text-[14px] leading-[21px] text-[#374151]">{entry.teacher}</p>}
          </>
        )}
      </button>
    </div>
  );
}

export function FreePeriodRow({ period, time, onClick }: { period: PeriodId; time: string; onClick: () => void }) {
  return (
    <div className="flex items-stretch border-b border-[#E5E7EB]">
      <PeriodGutter period={period} />
      <button
        type="button"
        onClick={onClick}
        className="my-1.5 mr-3 flex min-w-0 flex-1 items-center justify-between rounded-xl border border-dashed border-[#D1D5DB] px-4 py-2.5 text-left active:bg-gray-50"
      >
        <span className="text-[14px] text-[#9CA3AF]">
          <span className="font-medium text-[#6B7280]">{time}</span> · Free
        </span>
        <Plus className="h-[18px] w-[18px] text-[#9CA3AF]" />
      </button>
    </div>
  );
}
