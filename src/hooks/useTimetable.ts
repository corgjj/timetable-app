import { useCallback, useEffect, useState } from 'react';
import type { TimetableData } from '../types';
import { buildDefaultData, normalizeData } from '../lib/schedule';

const DATA_KEY = 'timetable-data-v1';

function loadData(): TimetableData {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    if (raw) return normalizeData(JSON.parse(raw));
  } catch (err) {
    console.warn('Could not read saved timetable, using defaults.', err);
  }
  return buildDefaultData();
}

/** Timetable data, auto-saved to localStorage on every change. */
export function useTimetable() {
  const [data, setData] = useState<TimetableData>(loadData);

  useEffect(() => {
    try {
      localStorage.setItem(DATA_KEY, JSON.stringify(data));
    } catch (err) {
      console.warn('Could not save timetable.', err);
    }
  }, [data]);

  const resetToDefault = useCallback(() => setData(buildDefaultData()), []);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `timetable-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, [data]);

  /** Resolves on success; rejects with a readable message on bad files. */
  const importJson = useCallback(async (file: File) => {
    const text = await file.text();
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error('That file is not valid JSON.');
    }
    setData(normalizeData(parsed));
  }, []);

  return { data, setData, resetToDefault, exportJson, importJson };
}
