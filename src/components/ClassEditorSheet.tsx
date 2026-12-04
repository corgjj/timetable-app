import { Check, Copy, Minus, Plus, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { ClassEntry, EditScope, PeriodId, ResolvedEntry, TimetableData, Weekday } from '../types';
import { WEEKDAYS, WEEKDAY_LONG, WEEKDAY_SHORT, formatShortDate, toKey, weekdayOf } from '../lib/date';
import { PERIODS, allWeeklyEntries, blankEntry, type DuplicateTarget } from '../lib/schedule';
import { THEMES, THEME_KEYS } from '../lib/theme';
import { formatRange, toMinutes } from '../lib/time';
import { BottomSheet } from './BottomSheet';
import { TaskBadge } from './ClassCard';

interface Props {
  open: boolean;
  date: Date;
  /** Existing class being edited, or null to add a new one. */
  original: ResolvedEntry | null;
  initialPeriod: PeriodId;
  data: TimetableData;
  onClose: () => void;
  onSave: (entry: ClassEntry, scope: EditScope) => void;
  onDelete: (scope: EditScope) => void;
  onDuplicate: (entry: ClassEntry, target: DuplicateTarget) => void;
  /** Lock where changes are saved (the Edit Timetable screen picks this itself). */
  fixedScope?: EditScope;
}

const inputCls =
  'w-full rounded-xl border border-[#E1E5EB] bg-[#F8F9FB] px-3.5 py-2.5 text-[16px] text-[#111827] outline-none placeholder:text-[#9CA3AF] focus:border-[#1870E8] focus:bg-white focus:ring-2 focus:ring-[#1870E8]/15';

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] font-medium text-[#6B7280]">{label}</span>
      {children}
    </label>
  );
}

function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="mb-2 text-[13px] font-medium text-[#6B7280]">{children}</p>;
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex rounded-xl bg-[#EEF0F4] p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`flex-1 rounded-lg px-2 py-2 text-[14px] transition-colors ${
            value === o.value ? 'bg-white font-semibold text-[#1870E8] shadow-sm' : 'text-[#4B5563]'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function ClassEditorSheet({ open, date, original, initialPeriod, data, onClose, onSave, onDelete, onDuplicate, fixedScope }: Props) {
  const weekday = weekdayOf(date);
  const [draft, setDraft] = useState<ClassEntry>(() => blankEntry(initialPeriod));
  const [useBell, setUseBell] = useState(true);
  const [customStart, setCustomStart] = useState('09:00');
  const [customEnd, setCustomEnd] = useState('09:45');
  const [scope, setScope] = useState<EditScope>('all');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [dupOpen, setDupOpen] = useState(false);
  const [dupMode, setDupMode] = useState<'weekday' | 'date'>('weekday');
  const [dupDay, setDupDay] = useState<Weekday>('mon');
  const [dupDate, setDupDate] = useState('');

  // Re-initialise whenever the sheet opens for a class.
  useEffect(() => {
    if (!open) return;
    const base = original ? structuredClone(original.entry) : blankEntry(initialPeriod);
    setDraft(base);
    const bell = data.bellSchedule[base.period];
    setUseBell(!base.customTime);
    setCustomStart(base.customTime?.start ?? bell.start);
    setCustomEnd(base.customTime?.end ?? bell.end);
    setScope(fixedScope ?? (original && original.source !== 'weekly' ? 'date' : 'all'));
    setConfirmDelete(false);
    setDupOpen(false);
    setDupMode('weekday');
    setDupDay(WEEKDAYS[(WEEKDAYS.indexOf(weekday) + 1) % 5] ?? 'mon');
    setDupDate(toKey(date));
  }, [open, original, initialPeriod, fixedScope]);

  const suggestions = useMemo(() => {
    const all = allWeeklyEntries(data).map((x) => x.entry);
    const uniq = (f: (e: ClassEntry) => string) => [...new Set(all.map(f).filter(Boolean))].sort();
    return {
      subject: uniq((e) => (e.period === 'homeroom' ? '' : e.subject)),
      program: uniq((e) => e.program),
      room: uniq((e) => e.room),
      teacher: uniq((e) => e.teacher),
    };
  }, [data]);

  const isHomeroom = draft.period === 'homeroom';
  const bell = data.bellSchedule[draft.period];
  const timeError = !useBell && toMinutes(customEnd) <= toMinutes(customStart) ? 'End time must be after start time.' : '';
  const theme = THEMES[draft.theme];
  const dayName = WEEKDAY_LONG[weekday];
  const set = <K extends keyof ClassEntry>(key: K, value: ClassEntry[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const buildEntry = (): ClassEntry => ({
    ...draft,
    subject: draft.subject.trim() || (isHomeroom ? 'Homeroom' : 'Untitled class'),
    program: draft.program.trim(),
    room: draft.room.trim(),
    teacher: draft.teacher.trim(),
    customTime: useBell ? null : { start: customStart, end: customEnd },
  });

  const handleSave = () => {
    if (timeError) return;
    onSave(buildEntry(), scope);
  };

  const handleDuplicate = () => {
    if (timeError) return;
    if (dupMode === 'weekday') onDuplicate(buildEntry(), { kind: 'weekday', day: dupDay });
    else if (dupDate) onDuplicate(buildEntry(), { kind: 'date', dateKey: dupDate });
  };

  const isAddedOneOff = original?.source === 'added';
  const scopeOptions: { value: EditScope; label: string }[] = [
    { value: 'all', label: `All ${dayName}s` },
    { value: 'date', label: `Only ${formatShortDate(date)}` },
  ];

  return (
    <BottomSheet
      open={open}
      title={original ? (isHomeroom ? 'Edit Homeroom' : 'Edit Class') : 'Add Class'}
      onClose={onClose}
      footer={
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-12 flex-1 rounded-xl bg-[#F1F3F6] text-[16px] font-medium text-[#374151] active:bg-[#E5E7EB]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!!timeError}
            className="flex h-12 flex-[2] items-center justify-center gap-1.5 rounded-xl bg-[#1870E8] text-[16px] font-semibold text-white active:bg-[#125CC2] disabled:opacity-50"
          >
            <Check className="h-5 w-5" strokeWidth={2.5} />
            {original ? 'Save' : 'Add Class'}
          </button>
        </div>
      }
    >
      {/* Live preview */}
      <div
        className="mb-4 rounded-xl border px-4 py-3"
        style={{ backgroundColor: theme.bg, borderColor: theme.border }}
        aria-hidden="true"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            {isHomeroom ? (
              <p className="text-[16px] font-semibold" style={{ color: theme.accent }}>
                {draft.subject || 'Homeroom'}
              </p>
            ) : (
              <>
                <p className="text-[14px] font-medium text-[#374151]">
                  {useBell ? formatRange(bell.start, bell.end) : formatRange(customStart, customEnd)}
                </p>
                <p className="truncate text-[16px] font-semibold text-[#111827]">{draft.subject || 'Class name'}</p>
                <p className="truncate text-[13px] text-[#4B5563]">
                  {[draft.program, draft.room, draft.teacher].filter(Boolean).join(' · ') || 'Program · Room · Teacher'}
                </p>
              </>
            )}
          </div>
          <TaskBadge count={draft.taskCount} />
        </div>
      </div>

      {/* Scope */}
      {fixedScope ? (
        <p className="mb-4 rounded-xl bg-[#EEF4FD] px-3.5 py-2.5 text-[14px] text-[#1E4F9C]">
          {fixedScope === 'all' ? (
            <>
              Changes apply to <strong>every {dayName}</strong>
            </>
          ) : (
            <>
              Changes apply <strong>only to {formatShortDate(date)}</strong>
            </>
          )}
        </p>
      ) : isAddedOneOff ? (
        <div className="mb-4">
          <SectionLabel>Repeats</SectionLabel>
          <Segmented
            value={scope}
            onChange={setScope}
            options={[
              { value: 'date', label: `Only ${formatShortDate(date)}` },
              { value: 'all', label: `Every ${dayName}` },
            ]}
          />
        </div>
      ) : (
        <div className="mb-4">
          <SectionLabel>{original ? 'Apply changes to' : 'Add to'}</SectionLabel>
          <Segmented value={scope} onChange={setScope} options={scopeOptions} />
          {original?.source === 'override' && scope === 'all' && (
            <p className="mt-1.5 text-[12px] text-[#6B7280]">This date currently has its own edits; saving will replace them.</p>
          )}
        </div>
      )}

      {/* Period */}
      <div className="mb-4">
        <SectionLabel>Period</SectionLabel>
        <div className="grid grid-cols-9 gap-1">
          {PERIODS.map((p) => (
            <button
              key={String(p)}
              type="button"
              onClick={() =>
                setDraft((d) => ({
                  ...d,
                  period: p,
                  subject: p === 'homeroom' && !d.subject.trim() ? 'Homeroom' : d.subject,
                }))
              }
              className={`h-10 rounded-lg text-[14px] font-medium transition-colors ${
                draft.period === p ? 'bg-[#1870E8] text-white' : 'bg-[#EEF0F4] text-[#374151]'
              }`}
              aria-label={p === 'homeroom' ? 'Homeroom' : `Period ${p}`}
            >
              {p === 'homeroom' ? 'HR' : p}
            </button>
          ))}
        </div>
      </div>

      {/* Details */}
      <div className="mb-4 space-y-3">
        <Field label={isHomeroom ? 'Title' : 'Subject'}>
          <input
            className={inputCls}
            value={draft.subject}
            onChange={(e) => set('subject', e.target.value)}
            placeholder={isHomeroom ? 'Homeroom' : 'e.g. Mathematics 1 1'}
            list="dl-subject"
          />
        </Field>
        {!isHomeroom && (
          <>
            <Field label="Program / subtitle">
              <input className={inputCls} value={draft.program} onChange={(e) => set('program', e.target.value)} placeholder="e.g. IB Foundation" list="dl-program" />
            </Field>
            <div className="grid grid-cols-[1fr_1.6fr] gap-3">
              <Field label="Room">
                <input className={inputCls} value={draft.room} onChange={(e) => set('room', e.target.value)} placeholder="e.g. 3-7" list="dl-room" />
              </Field>
              <Field label="Teacher">
                <input className={inputCls} value={draft.teacher} onChange={(e) => set('teacher', e.target.value)} placeholder="e.g. Davit Aspanidze" list="dl-teacher" />
              </Field>
            </div>
          </>
        )}
        {(['subject', 'program', 'room', 'teacher'] as const).map((k) => (
          <datalist key={k} id={`dl-${k}`}>
            {suggestions[k].map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
        ))}
      </div>

      {/* Time */}
      <div className="mb-4">
        <SectionLabel>Time</SectionLabel>
        <button
          type="button"
          onClick={() => {
            if (useBell) {
              setCustomStart(bell.start);
              setCustomEnd(bell.end);
            }
            setUseBell(!useBell);
          }}
          className="flex w-full items-center justify-between rounded-xl border border-[#E1E5EB] bg-[#F8F9FB] px-3.5 py-2.5 text-left"
          role="switch"
          aria-checked={useBell}
        >
          <span>
            <span className="block text-[15px] text-[#111827]">Use bell schedule time</span>
            <span className="block text-[13px] text-[#6B7280]">
              {isHomeroom ? 'Homeroom' : `Period ${draft.period}`}: {formatRange(bell.start, bell.end)}
            </span>
          </span>
          <span className={`relative h-[30px] w-[50px] shrink-0 rounded-full transition-colors ${useBell ? 'bg-[#34C759]' : 'bg-[#D1D5DB]'}`}>
            <span
              className={`absolute top-[2px] h-[26px] w-[26px] rounded-full bg-white shadow transition-transform ${
                useBell ? 'translate-x-[22px]' : 'translate-x-[2px]'
              }`}
            />
          </span>
        </button>
        {!useBell && (
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Field label="Start">
              <input type="time" className={inputCls} value={customStart} onChange={(e) => setCustomStart(e.target.value)} />
            </Field>
            <Field label="End">
              <input type="time" className={inputCls} value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} />
            </Field>
          </div>
        )}
        {timeError && <p className="mt-1.5 text-[13px] text-[#D9534F]">{timeError}</p>}
      </div>

      {/* Color */}
      <div className="mb-4">
        <SectionLabel>Color</SectionLabel>
        <div className="grid grid-cols-4 gap-2">
          {THEME_KEYS.map((k) => {
            const t = THEMES[k];
            const active = draft.theme === k;
            return (
              <button
                key={k}
                type="button"
                onClick={() => set('theme', k)}
                className={`flex h-12 flex-col items-center justify-center rounded-xl border-2 text-[12px] font-medium ${active ? 'shadow-sm' : ''}`}
                style={{ backgroundColor: t.bg, borderColor: active ? t.accent : t.border, color: t.accent }}
                aria-pressed={active}
              >
                {active && <Check className="mb-0.5 h-4 w-4" strokeWidth={3} />}
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Task badge */}
      <div className="mb-5 flex items-center justify-between rounded-xl border border-[#E1E5EB] bg-[#F8F9FB] px-3.5 py-2">
        <span>
          <span className="block text-[15px] text-[#111827]">Task badge</span>
          <span className="block text-[13px] text-[#6B7280]">0 hides the badge</span>
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => set('taskCount', Math.max(0, draft.taskCount - 1))}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-[#E1E5EB] disabled:opacity-40"
            disabled={draft.taskCount === 0}
            aria-label="Decrease tasks"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-6 text-center text-[17px] font-semibold tabular-nums">{draft.taskCount}</span>
          <button
            type="button"
            onClick={() => set('taskCount', Math.min(99, draft.taskCount + 1))}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-[#E1E5EB]"
            aria-label="Increase tasks"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Duplicate */}
      <div className="mb-3 rounded-xl border border-[#E1E5EB]">
        <button
          type="button"
          onClick={() => setDupOpen((v) => !v)}
          className="flex w-full items-center gap-2 px-3.5 py-3 text-[15px] font-medium text-[#1870E8]"
          aria-expanded={dupOpen}
        >
          <Copy className="h-[18px] w-[18px]" />
          Duplicate to another day…
        </button>
        {dupOpen && (
          <div className="space-y-3 border-t border-[#EEF0F3] px-3.5 pb-3.5 pt-3">
            <Segmented
              value={dupMode}
              onChange={setDupMode}
              options={[
                { value: 'weekday', label: 'Every week on…' },
                { value: 'date', label: 'One date' },
              ]}
            />
            {dupMode === 'weekday' ? (
              <div className="grid grid-cols-7 gap-1">
                {WEEKDAYS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDupDay(d)}
                    className={`h-9 rounded-lg text-[13px] font-medium ${dupDay === d ? 'bg-[#1870E8] text-white' : 'bg-[#EEF0F4] text-[#374151]'}`}
                  >
                    {WEEKDAY_SHORT[d]}
                  </button>
                ))}
              </div>
            ) : (
              <input type="date" className={inputCls} value={dupDate} onChange={(e) => setDupDate(e.target.value)} />
            )}
            <button
              type="button"
              onClick={handleDuplicate}
              disabled={!!timeError || (dupMode === 'date' && !dupDate)}
              className="h-11 w-full rounded-xl bg-[#EEF4FD] text-[15px] font-semibold text-[#1870E8] active:bg-[#DCE8FB] disabled:opacity-50"
            >
              {dupMode === 'weekday' ? `Copy to every ${WEEKDAY_LONG[dupDay]}` : 'Copy to this date'}
            </button>
          </div>
        )}
      </div>

      {/* Delete */}
      {original && (
        <div className="mb-1">
          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#F3C9C8] text-[15px] font-medium text-[#D9534F] active:bg-[#FDEEEF]"
            >
              <Trash2 className="h-[18px] w-[18px]" />
              Delete {isHomeroom ? 'Homeroom' : 'class'}
            </button>
          ) : (
            <div className="rounded-xl border border-[#F3C9C8] bg-[#FDF3F3] p-3">
              <p className="mb-2.5 text-[14px] text-[#7F1D1D]">
                {isAddedOneOff
                  ? `Delete this one-off class on ${formatShortDate(date)}?`
                  : scope === 'all'
                    ? `Delete from every ${dayName}?`
                    : `Remove only on ${formatShortDate(date)}?`}
              </p>
              <div className="flex gap-2">
                <button type="button" onClick={() => setConfirmDelete(false)} className="h-10 flex-1 rounded-lg bg-white text-[14px] font-medium text-[#374151] ring-1 ring-[#E5E7EB]">
                  Keep
                </button>
                <button type="button" onClick={() => onDelete(scope)} className="h-10 flex-1 rounded-lg bg-[#D9534F] text-[14px] font-semibold text-white active:bg-[#C2413D]">
                  Delete
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </BottomSheet>
  );
}
