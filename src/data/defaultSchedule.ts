/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  DEFAULT TIMETABLE DATA
 *  Edit this file to bulk-change the built-in schedule.
 *
 *  • Times are 24-hour "HH:MM" strings.
 *  • `theme` is one of: 'green' | 'pink' | 'peach' | 'rose'
 *  • `period` is 'homeroom' or 1–8. Classes use the bell time for their period
 *    unless you give them `customTime: { start: '..', end: '..' }`.
 *  • `program`, `room`, `teacher`, `taskCount` are optional.
 *
 *  Changes here show up after "⋮ → Reset to Default" in the app (your saved
 *  edits in the browser take priority until you reset).
 * ─────────────────────────────────────────────────────────────────────────────
 */
import type { BellSchedule, ClassEntry, PeriodId, ThemeKey, TimeRange, Weekday } from '../types';

export interface ClassTemplate {
  period: PeriodId;
  subject: string;
  theme: ThemeKey;
  program?: string;
  room?: string;
  teacher?: string;
  taskCount?: number;
  customTime?: TimeRange | null;
}

export const defaultBellSchedule: BellSchedule = {
  homeroom: { start: '08:45', end: '09:00' },
  1: { start: '09:00', end: '09:45' },
  2: { start: '09:50', end: '10:35' },
  3: { start: '10:50', end: '11:35' },
  4: { start: '11:40', end: '12:25' },
  5: { start: '12:50', end: '13:35' },
  6: { start: '13:40', end: '14:25' },
  7: { start: '14:30', end: '15:15' },
  8: { start: '15:20', end: '16:05' },
};

const IB = 'IB Foundation';

export const defaultWeeklySchedule: Record<Weekday, ClassTemplate[]> = {
  mon: [
    { period: 'homeroom', subject: 'Homeroom', theme: 'pink' },
    { period: 1, subject: 'Mathematics 1 1', program: IB, room: '3-7', teacher: 'Davit Aspanidze', theme: 'pink', taskCount: 1 },
    { period: 2, subject: 'Mathematics 1 1', program: IB, room: '3-7', teacher: 'Davit Aspanidze', theme: 'pink', taskCount: 1 },
    { period: 5, subject: 'Physics 2 2', program: IB, room: 'Lab', teacher: 'Giorgi Grigolia', theme: 'green', taskCount: 1 },
    { period: 6, subject: 'Physics 2 2', program: IB, room: 'Lab', teacher: 'Giorgi Grigolia', theme: 'green', taskCount: 1 },
  ],
  tue: [
    { period: 'homeroom', subject: 'Homeroom', theme: 'pink' },
    { period: 1, subject: 'Chemistry 1 1', program: IB, room: 'Lab', teacher: 'Sopho Patsatsia', theme: 'pink' },
    { period: 2, subject: 'Chemistry 1 1', program: IB, room: 'Lab', teacher: 'Sopho Patsatsia', theme: 'green' },
    { period: 3, subject: 'English A 2 2', program: IB, room: '3-4', teacher: 'Mornay Coetzee', theme: 'green', taskCount: 1 },
    { period: 4, subject: 'English A 2 2', program: IB, room: '3-4', teacher: 'Mornay Coetzee', theme: 'peach', taskCount: 1 },
    { period: 5, subject: 'UCC Group 6 6', program: IB, theme: 'rose' },
    { period: 7, subject: 'History 1 1', program: IB, room: '3-5', teacher: 'Nikoloz Chkhaidze', theme: 'green' },
    { period: 8, subject: 'History 1 1', program: IB, room: '3-5', teacher: 'Nikoloz Chkhaidze', theme: 'green' },
  ],
  wed: [
    { period: 'homeroom', subject: 'Homeroom', theme: 'green' },
    { period: 2, subject: 'CAS Group 5 5', program: IB, room: '3-1', teacher: 'Iveri Shainidze', theme: 'peach' },
    { period: 3, subject: 'Spanish ab initio 3 SL 3', program: IB, room: '3-5', teacher: 'Fabian Restrepo', theme: 'green', taskCount: 1 },
    { period: 4, subject: 'Spanish ab initio 3 SL 3', program: IB, room: '3-5', teacher: 'Fabian Restrepo', theme: 'green', taskCount: 1 },
    { period: 5, subject: 'Physics 2 2', program: IB, room: '3-7', teacher: 'Giorgi Grigolia', theme: 'green', taskCount: 1 },
    { period: 6, subject: 'Physics 2 2', program: IB, room: '3-7', teacher: 'Giorgi Grigolia', theme: 'green', taskCount: 1 },
  ],
  thu: [
    { period: 'homeroom', subject: 'Homeroom', theme: 'green' },
    { period: 1, subject: 'Mathematics 1 1', program: IB, room: '3-7', teacher: 'Davit Aspanidze', theme: 'pink' },
    { period: 2, subject: 'Mathematics 1 1', program: IB, room: '3-7', teacher: 'Davit Aspanidze', theme: 'green' },
    { period: 7, subject: 'English A 2 2', program: IB, room: '3-4', teacher: 'Mornay Coetzee', theme: 'green', taskCount: 1 },
    { period: 8, subject: 'English A 2 2', program: IB, room: '3-4', teacher: 'Mornay Coetzee', theme: 'green', taskCount: 1 },
  ],
  fri: [
    { period: 'homeroom', subject: 'Homeroom', theme: 'green' },
    // Free periods — add classes with the + (Quick Add) button.
  ],
  sat: [],
  sun: [],
};

/** Turns a template into a full class entry with a stable id. */
export function templateToEntry(t: ClassTemplate, id: string): ClassEntry {
  return {
    id,
    period: t.period,
    subject: t.subject,
    program: t.program ?? '',
    room: t.room ?? '',
    teacher: t.teacher ?? '',
    theme: t.theme,
    taskCount: t.taskCount ?? 0,
    customTime: t.customTime ?? null,
  };
}
