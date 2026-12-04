import { CalendarPlus } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { BellSchedule, PeriodId, ResolvedEntry } from '../types';
import { useSwipe } from '../hooks/useSwipe';
import { formatRange, toMinutes } from '../lib/time';
import { PERIODS } from '../lib/schedule';
import { ClassRow, FreePeriodRow } from './ClassCard';

interface Props {
  items: ResolvedEntry[];
  bell: BellSchedule;
  isWeekend: boolean;
  showFreePeriods: boolean;
  highlightId: string | null;
  dayKey: string;
  onEdit: (item: ResolvedEntry) => void;
  onAdd: (period: PeriodId) => void;
  onSwipeDay: (delta: number) => void;
}

type Row = { kind: 'class'; item: ResolvedEntry } | { kind: 'free'; period: PeriodId };

export function DayTimetable({ items, bell, isWeekend, showFreePeriods, highlightId, dayKey, onEdit, onAdd, onSwipeDay }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const swipe = useSwipe((dir) => onSwipeDay(dir === 'left' ? 1 : -1), 70);

  // Reset scroll when the day changes.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [dayKey]);

  // Scroll a highlighted card (from search) into view.
  useEffect(() => {
    if (!highlightId) return;
    const el = scrollRef.current?.querySelector(`[data-entry-id="${CSS.escape(highlightId)}"]`);
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [highlightId, dayKey]);

  const rows: Row[] = [];
  if (showFreePeriods && !isWeekend) {
    const used = new Set(items.map((i) => i.entry.period));
    const freeSlots = PERIODS.filter((p) => p !== 'homeroom' && !used.has(p));
    const merged: Row[] = [
      ...items.map((item): Row => ({ kind: 'class', item })),
      ...freeSlots.map((period): Row => ({ kind: 'free', period })),
    ];
    const order = (r: Row) => {
      const p = r.kind === 'class' ? r.item.entry.period : r.period;
      if (p === 'homeroom') return -1;
      return toMinutes(r.kind === 'class' ? r.item.start : bell[p].start);
    };
    rows.push(...merged.sort((a, b) => order(a) - order(b)));
  } else {
    rows.push(...items.map((item): Row => ({ kind: 'class', item })));
  }

  return (
    <div ref={scrollRef} className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain border-t border-[#E5E7EB] bg-white" {...swipe}>
      {rows.length === 0 ? (
        <div className="flex flex-col items-center px-8 py-14 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#EEF4FD]">
            <CalendarPlus className="h-7 w-7 text-[#1870E8]" />
          </div>
          <p className="text-[16px] font-semibold text-[#111827]">No classes</p>
          <p className="mt-1 text-[14px] text-[#6B7280]">Enjoy the day off, or tap + to add a class.</p>
        </div>
      ) : (
        rows.map((r) =>
          r.kind === 'class' ? (
            <ClassRow key={r.item.entry.id} item={r.item} highlighted={highlightId === r.item.entry.id} onClick={() => onEdit(r.item)} />
          ) : (
            <FreePeriodRow
              key={`free-${r.period}`}
              period={r.period}
              time={formatRange(bell[r.period].start, bell[r.period].end)}
              onClick={() => onAdd(r.period)}
            />
          ),
        )
      )}
      <div className="h-6" />
    </div>
  );
}
