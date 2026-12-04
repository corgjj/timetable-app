import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ClassEntry, EditScope, PeriodId, ResolvedEntry, Weekday } from './types';
import { useTimetable } from './hooks/useTimetable';
import { WEEKDAYS, WEEKDAY_LONG, addDays, formatShortDate, fromKey, isSameDay, startOfDay, startOfWeek, toKey, weekDates, weekdayOf } from './lib/date';
import { PERIODS, deleteEntry, duplicateEntry, resolveDay, saveEntry, updateBellSchedule, type DuplicateTarget } from './lib/schedule';
import { Header, type TopTab } from './components/Header';
import { MonthCalendar } from './components/MonthCalendar';
import { DayTimetable } from './components/DayTimetable';
import { BottomNav } from './components/BottomNav';
import { ClassEditorSheet } from './components/ClassEditorSheet';
import { BellScheduleSheet } from './components/BellScheduleSheet';
import { MenuPopover } from './components/MenuPopover';
import { SearchView } from './components/SearchView';
import { WeekOverview } from './components/WeekOverview';
import { InboxSheet, InstallHelpSheet, type InboxItem } from './components/InfoSheets';

interface EditorState {
  open: boolean;
  date: Date;
  original: ResolvedEntry | null;
  initialPeriod: PeriodId;
}

function monthOf(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export default function App() {
  const { data, setData, prefs, setPrefs, resetToDefault, exportJson, importJson } = useTimetable();

  const [today, setToday] = useState(() => startOfDay(new Date()));
  const [selected, setSelected] = useState(today);
  const [viewMonth, setViewMonth] = useState(() => monthOf(today));
  const [expanded, setExpanded] = useState(true);
  const [topTab, setTopTab] = useState<TopTab>('timetables');
  const [nav, setNav] = useState<'home' | 'search'>('home');
  const [editor, setEditor] = useState<EditorState>({ open: false, date: today, original: null, initialPeriod: 1 });
  const [bellOpen, setBellOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Keep "today" correct if the app stays open past midnight / resumes from background.
  useEffect(() => {
    const refresh = () => setToday((t) => (isSameDay(t, new Date()) ? t : startOfDay(new Date())));
    const id = setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!highlightId) return;
    const t = setTimeout(() => setHighlightId(null), 2400);
    return () => clearTimeout(t);
  }, [highlightId]);

  const selectedKey = toKey(selected);
  const dayItems = useMemo(() => resolveDay(data, selectedKey), [data, selectedKey]);

  const inboxItems = useMemo<InboxItem[]>(
    () =>
      weekDates(selected).flatMap((date) =>
        resolveDay(data, toKey(date))
          .filter((item) => item.entry.taskCount > 0)
          .map((item) => ({ date, item })),
      ),
    [data, selected],
  );
  const inboxCount = inboxItems.reduce((n, x) => n + x.item.entry.taskCount, 0);

  const customTimeCount = useMemo(() => {
    let n = 0;
    for (const day of WEEKDAYS) n += data.weekly[day].filter((e) => e.customTime).length;
    for (const ov of Object.values(data.overrides)) {
      n += Object.values(ov.replaced).filter((e) => e.customTime).length + ov.added.filter((e) => e.customTime).length;
    }
    return n;
  }, [data]);

  const select = useCallback((d: Date) => {
    setSelected(startOfDay(d));
    setViewMonth(monthOf(d));
  }, []);

  const closeEditor = useCallback(() => setEditor((e) => ({ ...e, open: false })), []);

  const openEditor = (date: Date, original: ResolvedEntry | null, initialPeriod: PeriodId = 1) =>
    setEditor({ open: true, date, original, initialPeriod: original?.entry.period ?? initialPeriod });

  const quickAdd = () => {
    const used = new Set(dayItems.map((i) => i.entry.period));
    const firstFree = PERIODS.find((p) => p !== 'homeroom' && !used.has(p)) ?? 1;
    setNav('home');
    openEditor(selected, null, firstFree);
  };

  const scopeLabel = (date: Date, scope: EditScope) =>
    scope === 'all' ? `every ${WEEKDAY_LONG[weekdayOf(date)]}` : formatShortDate(date);

  const handleSave = (entry: ClassEntry, scope: EditScope) => {
    const key = toKey(editor.date);
    setData((d) => saveEntry(d, key, editor.original, entry, scope));
    setToast(`${editor.original ? 'Saved' : 'Added'} for ${scopeLabel(editor.date, scope)}`);
    closeEditor();
  };

  const handleDelete = (scope: EditScope) => {
    if (!editor.original) return;
    const key = toKey(editor.date);
    const original = editor.original;
    setData((d) => deleteEntry(d, key, original, scope));
    setToast(original.source === 'added' ? 'Deleted' : `Removed from ${scopeLabel(editor.date, scope)}`);
    closeEditor();
  };

  const handleDuplicate = (entry: ClassEntry, target: DuplicateTarget) => {
    setData((d) => duplicateEntry(d, entry, target));
    setToast(
      target.kind === 'weekday' ? `Copied to every ${WEEKDAY_LONG[target.day]}` : `Copied to ${formatShortDate(fromKey(target.dateKey))}`,
    );
    closeEditor();
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      await importJson(file);
      setToast('Timetable imported');
    } catch (err) {
      alert(`Import failed: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleReset = () => {
    if (confirm('Reset the timetable and bell schedule to the built-in defaults? Your edits will be lost (export first to keep a copy).')) {
      resetToDefault();
      setToast('Reset to default timetable');
    }
  };

  const jumpTo = (date: Date, entryId: string) => {
    setNav('home');
    setTopTab('timetables');
    select(date);
    setHighlightId(entryId);
  };

  const pickFromSearch = (day: Weekday, entryId: string) => {
    // The matching weekday in the currently selected week.
    jumpTo(addDays(startOfWeek(selected), WEEKDAYS.indexOf(day)), entryId);
  };

  const onBack = () => {
    if (topTab === 'calendar') setTopTab('timetables');
    else select(today);
  };

  const isWeekend = selected.getDay() === 0 || selected.getDay() === 6;

  return (
    <div className="mx-auto flex h-[100dvh] max-w-[430px] flex-col overflow-hidden bg-white shadow-lg">
      {nav === 'search' ? (
        <SearchView data={data} onBack={() => setNav('home')} onPick={pickFromSearch} />
      ) : (
        <>
          <Header
            tab={topTab}
            onTabChange={(t) => {
              setTopTab(t);
              // The week grid needs the room: show the calendar as a single week strip.
              if (t === 'calendar') setExpanded(false);
            }}
            onBack={onBack} onMenu={() => setMenuOpen(true)} />
          <MonthCalendar
            selected={selected}
            today={today}
            viewMonth={viewMonth}
            expanded={expanded}
            onSelect={select}
            onViewMonthChange={setViewMonth}
            onToggleExpanded={() => {
              setExpanded((v) => !v);
              setViewMonth(monthOf(selected));
            }}
            onToday={() => select(today)}
          />
          {topTab === 'timetables' ? (
            <DayTimetable
              items={dayItems}
              bell={data.bellSchedule}
              isWeekend={isWeekend}
              showFreePeriods={prefs.showFreePeriods}
              highlightId={highlightId}
              dayKey={selectedKey}
              onEdit={(item) => openEditor(selected, item)}
              onAdd={(period) => openEditor(selected, null, period)}
              onSwipeDay={(delta) => select(addDays(selected, delta))}
            />
          ) : (
            <WeekOverview
              data={data}
              selected={selected}
              today={today}
              onOpenDay={(d) => {
                select(d);
                setTopTab('timetables');
              }}
              onEdit={(d, item) => openEditor(d, item)}
            />
          )}
        </>
      )}

      <BottomNav
        active={nav}
        inboxCount={inboxCount}
        onHome={() => {
          setNav('home');
          setTopTab('timetables');
        }}
        onSearch={() => setNav('search')}
        onQuickAdd={quickAdd}
        onInbox={() => setInboxOpen(true)}
        onMe={() => setMenuOpen(true)}
      />

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+92px)] z-[60] flex justify-center px-6">
          <div className="animate-pop rounded-full bg-[#111827]/90 px-4 py-2.5 text-[14px] font-medium text-white shadow-lg">{toast}</div>
        </div>
      )}

      <MenuPopover
        open={menuOpen}
        showFreePeriods={prefs.showFreePeriods}
        onClose={() => setMenuOpen(false)}
        onBellSchedule={() => setBellOpen(true)}
        onToggleFree={() => setPrefs((p) => ({ ...p, showFreePeriods: !p.showFreePeriods }))}
        onExport={exportJson}
        onImport={() => fileRef.current?.click()}
        onReset={handleReset}
        onInstallHelp={() => setInstallOpen(true)}
      />

      <ClassEditorSheet
        open={editor.open}
        date={editor.date}
        original={editor.original}
        initialPeriod={editor.initialPeriod}
        data={data}
        onClose={closeEditor}
        onSave={handleSave}
        onDelete={handleDelete}
        onDuplicate={handleDuplicate}
      />

      <BellScheduleSheet
        open={bellOpen}
        bell={data.bellSchedule}
        customTimeCount={customTimeCount}
        onClose={() => setBellOpen(false)}
        onSave={(bell, reset) => {
          setData((d) => updateBellSchedule(d, bell, reset));
          setBellOpen(false);
          setToast('Bell schedule updated for all days');
        }}
      />

      <InboxSheet
        open={inboxOpen}
        items={inboxItems}
        onClose={() => setInboxOpen(false)}
        onPick={(x) => {
          setInboxOpen(false);
          jumpTo(x.date, x.item.entry.id);
        }}
      />

      <InstallHelpSheet open={installOpen} onClose={() => setInstallOpen(false)} />

      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => handleImportFile(e.target.files?.[0])}
      />
    </div>
  );
}
