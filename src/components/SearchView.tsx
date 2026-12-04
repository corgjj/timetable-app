import { ArrowLeft, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { TimetableData, Weekday } from '../types';
import { WEEKDAYS, WEEKDAY_LONG } from '../lib/date';
import { allWeeklyEntries } from '../lib/schedule';
import { THEMES } from '../lib/theme';
import { formatRange } from '../lib/time';
import { PeriodGutter, TaskBadge } from './ClassCard';

interface Props {
  data: TimetableData;
  onBack: () => void;
  onPick: (day: Weekday, entryId: string) => void;
}

type Field = 'all' | 'subject' | 'teacher' | 'room';

export function SearchView({ data, onBack, onPick }: Props) {
  const [query, setQuery] = useState('');
  const [field, setField] = useState<Field>('all');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const all = useMemo(() => allWeeklyEntries(data), [data]);
  const q = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!q) return all.filter((r) => r.entry.period !== 'homeroom');
    return all.filter(({ entry }) => {
      const hay =
        field === 'all' ? [entry.subject, entry.teacher, entry.room, entry.program] : [entry[field]];
      return hay.some((s) => s.toLowerCase().includes(q));
    });
  }, [all, q, field]);

  const grouped = WEEKDAYS.map((day) => ({ day, items: results.filter((r) => r.day === day) })).filter((g) => g.items.length);

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white">
      <header className="shrink-0 bg-[#1870E8] px-3 pb-3 pt-[calc(env(safe-area-inset-top)+8px)] text-white">
        <div className="flex items-center gap-2">
          <button type="button" onClick={onBack} aria-label="Back" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full active:bg-white/15">
            <ArrowLeft className="h-[26px] w-[26px]" strokeWidth={2.25} />
          </button>
          <div className="flex h-11 flex-1 items-center gap-2 rounded-xl bg-white px-3 text-[#111827]">
            <Search className="h-5 w-5 shrink-0 text-[#9CA3AF]" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search subject, teacher or room"
              className="min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-[#9CA3AF] [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search" className="rounded-full bg-[#E5E7EB] p-0.5">
                <X className="h-4 w-4 text-[#4B5563]" />
              </button>
            )}
          </div>
        </div>
        <div className="mt-2.5 flex gap-2 overflow-x-auto pl-12">
          {(['all', 'subject', 'teacher', 'room'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setField(f)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-[14px] capitalize ${
                field === f ? 'bg-white font-medium text-[#1870E8]' : 'bg-[#125CC2] text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {grouped.length === 0 ? (
          <div className="px-8 py-16 text-center">
            <p className="text-[16px] font-semibold text-[#111827]">No matches</p>
            <p className="mt-1 text-[14px] text-[#6B7280]">Try a different subject, teacher, or room.</p>
          </div>
        ) : (
          <>
            <p className="px-5 pb-1 pt-3 text-[13px] text-[#6B7280]">
              {results.length} {results.length === 1 ? 'class' : 'classes'} in your weekly timetable
            </p>
            {grouped.map(({ day, items }) => (
              <section key={day}>
                <h3 className="sticky top-0 z-10 bg-white/95 px-5 py-2 text-[14px] font-semibold text-[#1870E8] backdrop-blur">
                  {WEEKDAY_LONG[day]}
                </h3>
                {items.map(({ entry, time }) => {
                  const t = THEMES[entry.theme];
                  return (
                    <div key={entry.id} className="flex items-stretch border-b border-[#E5E7EB]">
                      <PeriodGutter period={entry.period} />
                      <button
                        type="button"
                        onClick={() => onPick(day, entry.id)}
                        className="my-1.5 mr-3 min-w-0 flex-1 rounded-xl border px-4 py-2.5 text-left active:scale-[0.99]"
                        style={{ backgroundColor: t.bg, borderColor: t.border }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-[13px] font-medium text-[#374151]">{formatRange(time.start, time.end)}</p>
                          <TaskBadge count={entry.taskCount} />
                        </div>
                        <p className="text-[15px] font-semibold text-[#111827]">
                          <Highlight text={entry.subject} q={q} />
                        </p>
                        {entry.period !== 'homeroom' && (
                          <p className="truncate text-[13px] text-[#4B5563]">
                            {[entry.room, entry.teacher].filter(Boolean).map((s, i) => (
                              <span key={i}>
                                {i > 0 && ' · '}
                                <Highlight text={s} q={q} />
                              </span>
                            ))}
                          </p>
                        )}
                      </button>
                    </div>
                  );
                })}
              </section>
            ))}
          </>
        )}
        <div className="h-6" />
      </div>
    </div>
  );
}

function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const i = text.toLowerCase().indexOf(q);
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded bg-[#FFE58A] px-0.5 text-inherit">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}
