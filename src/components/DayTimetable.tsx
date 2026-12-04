import { CalendarPlus } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { ResolvedEntry } from '../types';
import { useSwipe } from '../hooks/useSwipe';
import { ClassRow } from './ClassCard';

interface Props {
  items: ResolvedEntry[];
  highlightId: string | null;
  dayKey: string;
  onSwipeDay: (delta: number) => void;
}

/** The main, read-only list of the selected day's classes. Editing lives behind Quick Add. */
export function DayTimetable({ items, highlightId, dayKey, onSwipeDay }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const swipe = useSwipe((dir) => onSwipeDay(dir === 'left' ? 1 : -1), 70);

  // Reset scroll when the day changes.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [dayKey]);

  // Scroll a highlighted card (from search or inbox) into view.
  useEffect(() => {
    if (!highlightId) return;
    const el = scrollRef.current?.querySelector(`[data-entry-id="${CSS.escape(highlightId)}"]`);
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [highlightId, dayKey]);

  return (
    <div ref={scrollRef} className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain border-t border-[#E5E7EB] bg-white" {...swipe}>
      {items.length === 0 ? (
        <div className="flex flex-col items-center px-8 py-14 text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#EEF4FD]">
            <CalendarPlus className="h-7 w-7 text-[#1870E8]" />
          </div>
          <p className="text-[16px] font-semibold text-[#111827]">No classes</p>
          <p className="mt-1 text-[14px] text-[#6B7280]">Tap Quick Add (+) below to add or edit classes.</p>
        </div>
      ) : (
        items.map((item) => <ClassRow key={item.entry.id} item={item} highlighted={highlightId === item.entry.id} />)
      )}
      <div className="h-6" />
    </div>
  );
}
