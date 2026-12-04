import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Weekday } from './types';
import { useTimetable } from './hooks/useTimetable';
import { WEEKDAYS, addDays, isSameDay, startOfDay, startOfWeek, toKey, weekDates } from './lib/date';
import { resolveDay, updateBellSchedule } from './lib/schedule';
import { Header, type TopTab } from './components/Header';
import { MonthCalendar } from './components/MonthCalendar';
import { DayTimetable } from './components/DayTimetable';
import { BottomNav } from './components/BottomNav';
import { EditTimetableView } from './components/EditTimetableView';
import { BellScheduleSheet } from './components/BellScheduleSheet';
import { MenuPopover } from './components/MenuPopover';
import { SearchView } from './components/SearchView';
import { WeekOverview } from './components/WeekOverview';
import { InboxSheet, InstallHelpSheet, type InboxItem } from './components/InfoSheets';

function monthOf(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export default function App() {
  const { data, setData, resetToDefault, exportJson, importJson } = useTimetable();

  const [today, setToday] = useState(() => startOfDay(new Date()));
  const [selected, setSelected] = useState(today);
  const [viewMonth, setViewMonth] = useState(() => monthOf(today));
  const [expanded, setExpanded] = useState(true);
  const [topTab, setTopTab] = useState<TopTab>('timetables');
  const [nav, setNav] = useState<'home' | 'search' | 'edit'>('home');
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

  return (
    <div className="app-shell full-height fixed inset-0 mx-auto flex max-w-[430px] flex-col overflow-hidden bg-white shadow-lg">
      {nav === 'search' ? (
        <SearchView data={data} onBack={() => setNav('home')} onPick={pickFromSearch} />
      ) : nav === 'edit' ? (
        <EditTimetableView
          data={data}
          setData={setData}
          initialDate={selected}
          onDone={(date) => {
            setNav('home');
            setTopTab('timetables');
            select(date);
          }}
          onOpenBell={() => setBellOpen(true)}
          onToast={setToast}
        />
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
              highlightId={highlightId}
              dayKey={selectedKey}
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
        onQuickAdd={() => setNav('edit')}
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
        onClose={() => setMenuOpen(false)}
        onBellSchedule={() => setBellOpen(true)}
        onExport={exportJson}
        onImport={() => fileRef.current?.click()}
        onReset={handleReset}
        onInstallHelp={() => setInstallOpen(true)}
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
