import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Clock, Pencil, Plus, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { ClassEntry, PeriodId, ResolvedEntry, TimetableData, Weekday } from '../types';
import { WEEKDAYS, WEEKDAY_LONG, WEEKDAY_SHORT, addDays, formatShortDate, fromKey, startOfWeek, toKey, weekdayOf } from '../lib/date';
import {
  PERIODS,
  clearDateOverride,
  contextItems,
  deleteInContext,
  duplicateEntry,
  moveInContext,
  saveInContext,
  type DuplicateTarget,
  type EditContext,
} from '../lib/schedule';
import { THEMES } from '../lib/theme';
import { formatRange } from '../lib/time';
import { ClassEditorSheet } from './ClassEditorSheet';
import { PeriodGutter, TaskBadge } from './ClassCard';

const SCHOOL_DAYS: Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri'];

interface Props {
  data: TimetableData;
  setData: Dispatch<SetStateAction<TimetableData>>;
  /** The date selected on the calendar when the screen opened. */
  initialDate: Date;
  onDone: (date: Date) => void;
  onOpenBell: () => void;
  onToast: (msg: string) => void;
}

interface EditorState {
  open: boolean;
  original: ResolvedEntry | null;
  initialPeriod: PeriodId;
}

/** Quick Add (+) screen: every slot for one day, where classes are added, edited and moved. */
export function EditTimetableView({ data, setData, initialDate, onDone, onOpenBell, onToast }: Props) {
  const initialDay = weekdayOf(initialDate);
  const [day, setDay] = useState<Weekday>(SCHOOL_DAYS.includes(initialDay) ? initialDay : 'mon');
  const [weekStart, setWeekStart] = useState(() => startOfWeek(initialDate));
  const [mode, setMode] = useState<'weekly' | 'date'>('weekly');
  const [editor, setEditor] = useState<EditorState>({ open: false, original: null, initialPeriod: 1 });
  const [flashId, setFlashId] = useState<string | null>(null);

  const date = addDays(weekStart, WEEKDAYS.indexOf(day));
  const dateKey = toKey(date);
  const ctx: EditContext = mode === 'weekly' ? { mode: 'weekly', day } : { mode: 'date', dateKey };
  const scopeText = mode === 'weekly' ? `every ${WEEKDAY_LONG[day]}` : formatShortDate(date);

  const items = contextItems(data, ctx);
  const hasDateChanges = mode === 'date' && !!data.overrides[dateKey];

  useEffect(() => {
    if (!flashId) return;
    const t = setTimeout(() => setFlashId(null), 900);
    return () => clearTimeout(t);
  }, [flashId]);

  const openEditor = (original: ResolvedEntry | null, period: PeriodId) => setEditor({ open: true, original, initialPeriod: period });
  const closeEditor = () => setEditor((e) => ({ ...e, open: false }));

  const handleSave = (entry: ClassEntry) => {
    setData((d) => saveInContext(d, ctx, editor.original, entry));
    onToast(`${editor.original ? 'Saved' : 'Added'} for ${scopeText}`);
    setFlashId(entry.id);
    closeEditor();
  };

  const handleDelete = () => {
    const original = editor.original;
    if (!original) return;
    setData((d) => deleteInContext(d, ctx, original));
    onToast(`Removed from ${scopeText}`);
    closeEditor();
  };

  const handleDuplicate = (entry: ClassEntry, target: DuplicateTarget) => {
    setData((d) => duplicateEntry(d, entry, target));
    onToast(target.kind === 'weekday' ? `Copied to every ${WEEKDAY_LONG[target.day]}` : `Copied to ${formatShortDate(fromKey(target.dateKey))}`);
    closeEditor();
  };

  const move = (item: ResolvedEntry, target: PeriodId) => {
    const swapping = items.some((i) => i.entry.period === target && i.entry.id !== item.entry.id);
    setData((d) => moveInContext(d, ctx, item, target));
    setFlashId(item.entry.id);
    onToast(`${swapping ? 'Swapped into' : 'Moved to'} period ${target}`);
  };

  const resetDate = () => {
    if (!confirm(`Undo every one-date change on ${formatShortDate(date)} so it matches the weekly schedule?`)) return;
    setData((d) => clearDateOverride(d, dateKey));
    onToast(`${formatShortDate(date)} matches the weekly schedule`);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white">
      {/* Header */}
      <header className="shrink-0 bg-[#1870E8] pt-[env(safe-area-inset-top)] text-white">
        <div className="relative flex h-[58px] items-center justify-between border-b border-white/15 px-3">
          <button
            type="button"
            onClick={onOpenBell}
            aria-label="Bell times: edit period times"
            className="flex h-9 items-center gap-1.5 rounded-full bg-[#125CC2] px-3 text-[14px] font-medium active:bg-[#0F4FA8]"
          >
            <Clock className="h-[17px] w-[17px]" strokeWidth={2.25} />
            Times
          </button>
          <h1 className="pointer-events-none absolute inset-x-0 text-center text-[18px] font-semibold">Edit Timetable</h1>
          <button
            type="button"
            onClick={() => onDone(date)}
            className="h-9 rounded-full bg-white px-4 text-[15px] font-semibold text-[#1870E8] active:bg-white/85"
          >
            Done
          </button>
        </div>
        <div className="flex gap-1.5 px-4 py-2.5" role="tablist" aria-label="Day">
          {SCHOOL_DAYS.map((d) => {
            const active = d === day;
            return (
              <button
                key={d}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setDay(d)}
                className={`h-[42px] flex-1 rounded-lg text-[15px] transition-colors ${
                  active ? 'bg-white font-semibold text-[#1870E8]' : 'bg-[#125CC2] text-white/95'
                }`}
              >
                {WEEKDAY_SHORT[d]}
              </button>
            );
          })}
        </div>
      </header>

      {/* Weekly vs one date */}
      <div className="shrink-0 border-b border-[#E5E7EB] px-4 pb-3 pt-3">
        <div className="flex rounded-xl bg-[#EEF0F4] p-1">
          {(
            [
              { value: 'weekly', label: `Every ${WEEKDAY_SHORT[day]}` },
              { value: 'date', label: `Only ${formatShortDate(date)}` },
            ] as const
          ).map((o) => (
            <button
              key={o.value}
              type="button"
              onClick={() => setMode(o.value)}
              aria-pressed={mode === o.value}
              className={`flex-1 rounded-lg px-2 py-2 text-[14px] transition-colors ${
                mode === o.value ? 'bg-white font-semibold text-[#1870E8] shadow-sm' : 'text-[#4B5563]'
              }`}
            >
              {o.label}
            </button>
          ))}
        </div>
        {mode === 'date' ? (
          <div className="mt-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setWeekStart((w) => addDays(w, -7))}
              aria-label="Previous week"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#1870E8] active:bg-[#EEF4FD]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <p className="text-center text-[13px] text-[#6B7280]">
              Changes here affect <span className="font-semibold text-[#111827]">{formatShortDate(date)}</span> only
            </p>
            <button
              type="button"
              onClick={() => setWeekStart((w) => addDays(w, 7))}
              aria-label="Next week"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#1870E8] active:bg-[#EEF4FD]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        ) : (
          <p className="mt-2 text-center text-[13px] text-[#6B7280]">
            Changes repeat <span className="font-semibold text-[#111827]">every {WEEKDAY_LONG[day]}</span>
          </p>
        )}
      </div>

      {/* Slots */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {PERIODS.map((period) => {
          const here = items.filter((i) => i.entry.period === period);
          const time = data.bellSchedule[period];
          if (here.length === 0) {
            return (
              <div key={String(period)} className="flex items-stretch border-b border-[#E5E7EB]">
                <PeriodGutter period={period} />
                <button
                  type="button"
                  onClick={() => openEditor(null, period)}
                  className="my-1.5 mr-3 flex min-w-0 flex-1 items-center justify-between rounded-xl border border-dashed border-[#B9C7DC] px-4 py-3 text-left active:bg-[#F5F8FD]"
                >
                  <span className="min-w-0">
                    <span className="block text-[13px] text-[#6B7280]">{formatRange(time.start, time.end)}</span>
                    <span className="flex items-center gap-1 text-[15px] font-semibold text-[#1870E8]">
                      <Plus className="h-[18px] w-[18px]" strokeWidth={2.5} />
                      Add {period === 'homeroom' ? 'Homeroom' : 'Class'}
                    </span>
                  </span>
                </button>
              </div>
            );
          }
          return here.map((item) => (
            <SlotRow
              key={item.entry.id}
              item={item}
              showSourceTag={mode === 'date'}
              flash={flashId === item.entry.id}
              onEdit={() => openEditor(item, period)}
              onUp={typeof period === 'number' && period > 1 ? () => move(item, (period - 1) as PeriodId) : undefined}
              onDown={typeof period === 'number' && period < 8 ? () => move(item, (period + 1) as PeriodId) : undefined}
            />
          ));
        })}

        <p className="px-6 pb-2 pt-4 text-center text-[13px] leading-snug text-[#9CA3AF]">
          Tap a class to edit it. Use ▲ ▼ to move it to another period; a class already there swaps places.
        </p>
        {hasDateChanges && (
          <div className="px-4 pb-2">
            <button
              type="button"
              onClick={resetDate}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-[#E1E5EB] text-[14px] font-medium text-[#4B5563] active:bg-[#F3F4F6]"
            >
              <RotateCcw className="h-4 w-4" />
              Undo all changes for {formatShortDate(date)}
            </button>
          </div>
        )}
        <div className="h-6" />
      </div>

      <ClassEditorSheet
        open={editor.open}
        date={date}
        original={editor.original}
        initialPeriod={editor.initialPeriod}
        data={data}
        fixedScope={mode === 'weekly' ? 'all' : 'date'}
        onClose={closeEditor}
        onSave={handleSave}
        onDelete={handleDelete}
        onDuplicate={handleDuplicate}
      />
    </div>
  );
}

function SlotRow({
  item,
  showSourceTag,
  flash,
  onEdit,
  onUp,
  onDown,
}: {
  item: ResolvedEntry;
  showSourceTag: boolean;
  flash: boolean;
  onEdit: () => void;
  onUp?: () => void;
  onDown?: () => void;
}) {
  const { entry } = item;
  const theme = THEMES[entry.theme];
  const isHomeroom = entry.period === 'homeroom';
  const tag = showSourceTag ? (item.source === 'added' ? 'This date only' : item.source === 'override' ? 'Edited for this date' : '') : '';
  const arrowCls =
    'flex h-[34px] w-[34px] items-center justify-center rounded-lg bg-[#EEF0F4] text-[#374151] active:bg-[#DDE2EA] disabled:opacity-30';

  return (
    <div className="flex items-stretch border-b border-[#E5E7EB]">
      <PeriodGutter period={entry.period} />
      <button
        type="button"
        onClick={onEdit}
        style={{ backgroundColor: theme.bg, borderColor: theme.border }}
        className={`relative my-1.5 min-w-0 flex-1 rounded-xl border px-3.5 py-2.5 text-left transition-transform active:scale-[0.99] ${
          flash ? 'ring-2 ring-[#1870E8] ring-offset-1' : ''
        }`}
        aria-label={`Edit ${entry.subject}`}
      >
        <div className="flex items-start justify-between gap-2">
          <span className="min-w-0">
            {!isHomeroom && <span className="block text-[13px] font-medium text-[#374151]">{formatRange(item.start, item.end)}</span>}
            <span
              className="block truncate text-[15px] font-semibold text-[#111827]"
              style={isHomeroom ? { color: theme.accent } : undefined}
            >
              {entry.subject || 'Untitled class'}
            </span>
            {!isHomeroom && (entry.room || entry.teacher) && (
              <span className="block truncate text-[13px] text-[#4B5563]">{[entry.room, entry.teacher].filter(Boolean).join(' · ')}</span>
            )}
            {tag && (
              <span className="mt-1 inline-block rounded-md bg-white/80 px-1.5 py-0.5 text-[11px] font-medium text-[#1870E8] ring-1 ring-[#CFE0FA]">
                {tag}
              </span>
            )}
          </span>
          <span className="flex shrink-0 items-center gap-1.5">
            <TaskBadge count={entry.taskCount} />
            <Pencil className="h-[15px] w-[15px] text-[#6B7280]" />
          </span>
        </div>
      </button>
      <div className="mr-3 flex w-[42px] shrink-0 flex-col items-end justify-center gap-1 py-1.5">
        {!isHomeroom && (
          <>
            <button type="button" onClick={onUp} disabled={!onUp} className={arrowCls} aria-label={`Move ${entry.subject} up a period`}>
              <ChevronUp className="h-5 w-5" strokeWidth={2.5} />
            </button>
            <button type="button" onClick={onDown} disabled={!onDown} className={arrowCls} aria-label={`Move ${entry.subject} down a period`}>
              <ChevronDown className="h-5 w-5" strokeWidth={2.5} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
