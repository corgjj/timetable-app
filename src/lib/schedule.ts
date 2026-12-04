import { defaultBellSchedule, defaultWeeklySchedule, templateToEntry } from '../data/defaultSchedule';
import type {
  BellSchedule,
  ClassEntry,
  DateOverride,
  EditScope,
  PeriodId,
  ResolvedEntry,
  ThemeKey,
  TimetableData,
  TimeRange,
  Weekday,
} from '../types';
import { WEEKDAYS, fromKey, weekdayOf } from './date';
import { newId } from './id';
import { THEME_KEYS } from './theme';
import { isValidTime, toMinutes } from './time';

export const PERIODS: PeriodId[] = ['homeroom', 1, 2, 3, 4, 5, 6, 7, 8];

export function periodLabel(p: PeriodId): string {
  return p === 'homeroom' ? 'Homeroom' : `Period ${p}`;
}

// ── Defaults ────────────────────────────────────────────────────────────────

export function buildDefaultData(): TimetableData {
  const weekly = {} as Record<Weekday, ClassEntry[]>;
  for (const day of WEEKDAYS) {
    weekly[day] = defaultWeeklySchedule[day].map((t, i) => templateToEntry(t, `${day}-${i + 1}`));
  }
  return {
    version: 1,
    bellSchedule: structuredClone(defaultBellSchedule),
    weekly,
    overrides: {},
  };
}

export function blankEntry(period: PeriodId = 1): ClassEntry {
  return {
    id: newId(),
    period,
    subject: period === 'homeroom' ? 'Homeroom' : '',
    program: 'IB Foundation',
    room: '',
    teacher: '',
    theme: 'green',
    taskCount: 0,
    customTime: null,
  };
}

// ── Reading ─────────────────────────────────────────────────────────────────

export function timeFor(entry: ClassEntry, bell: BellSchedule): TimeRange {
  return entry.customTime ?? bell[entry.period] ?? { start: '00:00', end: '00:00' };
}

function periodOrder(p: PeriodId): number {
  return p === 'homeroom' ? 0 : p;
}

/** The classes for one date: weekly template + that date's overrides, sorted. */
export function resolveDay(data: TimetableData, dateKey: string): ResolvedEntry[] {
  const weekday = weekdayOf(fromKey(dateKey));
  const ov = data.overrides[dateKey];
  const out: ResolvedEntry[] = [];

  for (const e of data.weekly[weekday] ?? []) {
    if (ov?.removed.includes(e.id)) continue;
    const replaced = ov?.replaced[e.id];
    const entry = replaced ?? e;
    out.push({ entry, source: replaced ? 'override' : 'weekly', ...timeFor(entry, data.bellSchedule) });
  }
  for (const entry of ov?.added ?? []) {
    out.push({ entry, source: 'added', ...timeFor(entry, data.bellSchedule) });
  }

  return sortResolved(out);
}

function sortResolved(list: ResolvedEntry[]): ResolvedEntry[] {
  return list.sort((a, b) => {
    const ah = a.entry.period === 'homeroom' ? 0 : 1;
    const bh = b.entry.period === 'homeroom' ? 0 : 1;
    return ah - bh || toMinutes(a.start) - toMinutes(b.start) || periodOrder(a.entry.period) - periodOrder(b.entry.period);
  });
}

// ── Writing (all pure: return a new data object) ────────────────────────────

function cloneData(data: TimetableData): TimetableData {
  return structuredClone(data);
}

function getOverride(data: TimetableData, dateKey: string): DateOverride {
  if (!data.overrides[dateKey]) data.overrides[dateKey] = { replaced: {}, removed: [], added: [] };
  return data.overrides[dateKey];
}

function pruneOverrides(data: TimetableData): TimetableData {
  for (const [key, ov] of Object.entries(data.overrides)) {
    if (!Object.keys(ov.replaced).length && !ov.removed.length && !ov.added.length) delete data.overrides[key];
  }
  return data;
}

function removeWeeklyId(data: TimetableData, id: string) {
  for (const day of WEEKDAYS) data.weekly[day] = data.weekly[day].filter((e) => e.id !== id);
  for (const ov of Object.values(data.overrides)) {
    delete ov.replaced[id];
    ov.removed = ov.removed.filter((r) => r !== id);
  }
}

/**
 * Save a class.
 * @param original the entry as it appeared on `dateKey` (null when adding a new class)
 * @param scope   'all' = every week on this weekday, 'date' = only `dateKey`
 */
export function saveEntry(
  data: TimetableData,
  dateKey: string,
  original: ResolvedEntry | null,
  updated: ClassEntry,
  scope: EditScope,
): TimetableData {
  const next = cloneData(data);
  const weekday = weekdayOf(fromKey(dateKey));
  const entry = structuredClone(updated);

  if (!original) {
    if (scope === 'all') next.weekly[weekday].push(entry);
    else getOverride(next, dateKey).added.push(entry);
    return next;
  }

  if (original.source === 'added') {
    const ov = getOverride(next, dateKey);
    if (scope === 'all') {
      ov.added = ov.added.filter((e) => e.id !== original.entry.id);
      next.weekly[weekday].push(entry);
    } else {
      ov.added = ov.added.map((e) => (e.id === original.entry.id ? entry : e));
    }
    return pruneOverrides(next);
  }

  // weekly or override-of-weekly
  if (scope === 'all') {
    next.weekly[weekday] = next.weekly[weekday].map((e) => (e.id === original.entry.id ? entry : e));
    const ov = next.overrides[dateKey];
    if (ov) delete ov.replaced[original.entry.id];
  } else {
    getOverride(next, dateKey).replaced[original.entry.id] = entry;
  }
  return pruneOverrides(next);
}

export function deleteEntry(data: TimetableData, dateKey: string, original: ResolvedEntry, scope: EditScope): TimetableData {
  const next = cloneData(data);
  const id = original.entry.id;

  if (original.source === 'added') {
    const ov = getOverride(next, dateKey);
    ov.added = ov.added.filter((e) => e.id !== id);
  } else if (scope === 'all') {
    removeWeeklyId(next, id);
  } else {
    const ov = getOverride(next, dateKey);
    delete ov.replaced[id];
    if (!ov.removed.includes(id)) ov.removed.push(id);
  }
  return pruneOverrides(next);
}

export type DuplicateTarget = { kind: 'weekday'; day: Weekday } | { kind: 'date'; dateKey: string };

export function duplicateEntry(data: TimetableData, entry: ClassEntry, target: DuplicateTarget): TimetableData {
  const next = cloneData(data);
  const copy: ClassEntry = { ...structuredClone(entry), id: newId() };
  if (target.kind === 'weekday') next.weekly[target.day].push(copy);
  else getOverride(next, target.dateKey).added.push(copy);
  return next;
}

/** Replace the bell schedule; optionally drop every class's custom time so all follow it. */
export function updateBellSchedule(data: TimetableData, bell: BellSchedule, resetCustomTimes: boolean): TimetableData {
  const next = cloneData(data);
  next.bellSchedule = structuredClone(bell);
  if (resetCustomTimes) {
    const reset = (e: ClassEntry) => {
      e.customTime = null;
    };
    for (const day of WEEKDAYS) next.weekly[day].forEach(reset);
    for (const ov of Object.values(next.overrides)) {
      Object.values(ov.replaced).forEach(reset);
      ov.added.forEach(reset);
    }
  }
  return next;
}

/** Every distinct class across the weekly template (for search). */
export function allWeeklyEntries(data: TimetableData): { day: Weekday; entry: ClassEntry; time: TimeRange }[] {
  return WEEKDAYS.flatMap((day) =>
    data.weekly[day].map((entry) => ({ day, entry, time: timeFor(entry, data.bellSchedule) })),
  );
}

// ── Edit Timetable screen: work on either the weekly template or one date ──

export type EditContext = { mode: 'weekly'; day: Weekday } | { mode: 'date'; dateKey: string };

/** The classes the Edit Timetable screen shows for a context. */
export function contextItems(data: TimetableData, ctx: EditContext): ResolvedEntry[] {
  if (ctx.mode === 'date') return resolveDay(data, ctx.dateKey);
  return sortResolved(
    data.weekly[ctx.day].map((entry) => ({ entry, source: 'weekly' as const, ...timeFor(entry, data.bellSchedule) })),
  );
}

/** Add or update a class in the weekly template, or for one date only. */
export function saveInContext(data: TimetableData, ctx: EditContext, original: ResolvedEntry | null, entry: ClassEntry): TimetableData {
  if (ctx.mode === 'date') return saveEntry(data, ctx.dateKey, original, entry, 'date');
  const next = cloneData(data);
  const list = next.weekly[ctx.day];
  const i = list.findIndex((e) => e.id === entry.id);
  if (i >= 0) list[i] = structuredClone(entry);
  else list.push(structuredClone(entry));
  return next;
}

export function deleteInContext(data: TimetableData, ctx: EditContext, original: ResolvedEntry): TimetableData {
  if (ctx.mode === 'date') return deleteEntry(data, ctx.dateKey, original, 'date');
  const next = cloneData(data);
  removeWeeklyId(next, original.entry.id);
  return pruneOverrides(next);
}

/**
 * Move a class to another period. Any class already in that period swaps into
 * the old one. Moved classes follow the bell time of their new period.
 */
export function moveInContext(data: TimetableData, ctx: EditContext, item: ResolvedEntry, target: PeriodId): TimetableData {
  const from = item.entry.period;
  if (from === target) return data;
  const occupants = contextItems(data, ctx).filter((i) => i.entry.period === target && i.entry.id !== item.entry.id);
  let next = saveInContext(data, ctx, item, { ...item.entry, period: target, customTime: null });
  for (const o of occupants) next = saveInContext(next, ctx, o, { ...o.entry, period: from, customTime: null });
  return next;
}

/** Drop every one-date change on a date so it matches the weekly schedule again. */
export function clearDateOverride(data: TimetableData, dateKey: string): TimetableData {
  const next = cloneData(data);
  delete next.overrides[dateKey];
  return next;
}

// ── Import validation ───────────────────────────────────────────────────────

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function normPeriod(v: unknown): PeriodId | null {
  if (v === 'homeroom') return 'homeroom';
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 && n <= 8 ? (n as PeriodId) : null;
}

function normRange(v: unknown): TimeRange | null {
  if (!isObj(v) || !isValidTime(v.start) || !isValidTime(v.end)) return null;
  return { start: v.start, end: v.end };
}

function normEntry(v: unknown): ClassEntry | null {
  if (!isObj(v)) return null;
  const period = normPeriod(v.period);
  if (period === null) return null;
  const str = (x: unknown) => (typeof x === 'string' ? x : '');
  const theme = THEME_KEYS.includes(v.theme as ThemeKey) ? (v.theme as ThemeKey) : 'green';
  return {
    id: str(v.id) || newId(),
    period,
    subject: str(v.subject) || (period === 'homeroom' ? 'Homeroom' : 'Untitled'),
    program: str(v.program),
    room: str(v.room),
    teacher: str(v.teacher),
    theme,
    taskCount: Math.max(0, Math.floor(Number(v.taskCount) || 0)),
    customTime: normRange(v.customTime),
  };
}

function normEntries(v: unknown): ClassEntry[] {
  return Array.isArray(v) ? v.map(normEntry).filter((e): e is ClassEntry => e !== null) : [];
}

/** Validates/repairs data from localStorage or an imported file. Throws if unusable. */
export function normalizeData(raw: unknown): TimetableData {
  if (!isObj(raw) || !isObj(raw.weekly)) throw new Error('Not a timetable file (missing "weekly").');
  const defaults = buildDefaultData();

  const bell = structuredClone(defaults.bellSchedule);
  if (isObj(raw.bellSchedule)) {
    for (const p of PERIODS) {
      const r = normRange(raw.bellSchedule[String(p)]);
      if (r) bell[p] = r;
    }
  }

  const weekly = {} as Record<Weekday, ClassEntry[]>;
  for (const day of WEEKDAYS) weekly[day] = normEntries(raw.weekly[day]);

  const overrides: Record<string, DateOverride> = {};
  if (isObj(raw.overrides)) {
    for (const [key, ov] of Object.entries(raw.overrides)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || !isObj(ov)) continue;
      const replaced: Record<string, ClassEntry> = {};
      if (isObj(ov.replaced)) {
        for (const [id, e] of Object.entries(ov.replaced)) {
          const n = normEntry(e);
          if (n) replaced[id] = { ...n, id };
        }
      }
      const removed = Array.isArray(ov.removed) ? ov.removed.filter((x): x is string => typeof x === 'string') : [];
      overrides[key] = { replaced, removed, added: normEntries(ov.added) };
    }
  }

  return pruneOverrides({ version: 1, bellSchedule: bell, weekly, overrides });
}
