export type ThemeKey = 'green' | 'pink' | 'peach' | 'rose';

/** `'homeroom'` or a class period number 1–8. */
export type PeriodId = 'homeroom' | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

/** 24-hour "HH:MM" strings, e.g. "09:00" or "13:35". */
export interface TimeRange {
  start: string;
  end: string;
}

export type BellSchedule = Record<PeriodId, TimeRange>;

export interface ClassEntry {
  id: string;
  period: PeriodId;
  subject: string;
  program: string;
  room: string;
  teacher: string;
  theme: ThemeKey;
  taskCount: number;
  /** `null` = follow the bell schedule for this period. */
  customTime: TimeRange | null;
}

/** Changes that apply to one specific date only (keyed by "YYYY-MM-DD"). */
export interface DateOverride {
  /** Weekly classes edited just for this date, by weekly class id. */
  replaced: Record<string, ClassEntry>;
  /** Weekly class ids hidden on this date. */
  removed: string[];
  /** Extra one-off classes on this date. */
  added: ClassEntry[];
}

export interface TimetableData {
  version: 1;
  bellSchedule: BellSchedule;
  weekly: Record<Weekday, ClassEntry[]>;
  overrides: Record<string, DateOverride>;
}

export type EntrySource = 'weekly' | 'override' | 'added';

export interface ResolvedEntry {
  entry: ClassEntry;
  source: EntrySource;
  start: string;
  end: string;
}

export type EditScope = 'all' | 'date';
