import { useEffect, useState } from 'react';
import type { BellSchedule } from '../types';
import { defaultBellSchedule } from '../data/defaultSchedule';
import { PERIODS } from '../lib/schedule';
import { toMinutes } from '../lib/time';
import { BottomSheet } from './BottomSheet';
import { PeriodGutter } from './ClassCard';

interface Props {
  open: boolean;
  bell: BellSchedule;
  customTimeCount: number;
  onClose: () => void;
  onSave: (bell: BellSchedule, resetCustomTimes: boolean) => void;
}

const timeInput =
  'w-full min-w-0 rounded-lg border border-[#E1E5EB] bg-[#F8F9FB] px-2 py-2 text-center text-[16px] tabular-nums text-[#111827] outline-none focus:border-[#1870E8] focus:bg-white';

export function BellScheduleSheet({ open, bell, customTimeCount, onClose, onSave }: Props) {
  const [draft, setDraft] = useState<BellSchedule>(bell);
  const [resetCustom, setResetCustom] = useState(false);

  useEffect(() => {
    if (open) {
      setDraft(structuredClone(bell));
      setResetCustom(false);
    }
  }, [open, bell]);

  const invalid = PERIODS.filter((p) => toMinutes(draft[p].end) <= toMinutes(draft[p].start));

  const update = (p: (typeof PERIODS)[number], key: 'start' | 'end', value: string) =>
    setDraft((d) => ({ ...d, [p]: { ...d[p], [key]: value } }));

  return (
    <BottomSheet
      open={open}
      title="Bell Schedule"
      onClose={onClose}
      footer={
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setDraft(structuredClone(defaultBellSchedule))}
            className="h-12 flex-1 rounded-xl bg-[#F1F3F6] text-[15px] font-medium text-[#374151] active:bg-[#E5E7EB]"
          >
            Defaults
          </button>
          <button
            type="button"
            disabled={invalid.length > 0}
            onClick={() => onSave(draft, resetCustom)}
            className="h-12 flex-[2] rounded-xl bg-[#1870E8] text-[16px] font-semibold text-white active:bg-[#125CC2] disabled:opacity-50"
          >
            Save &amp; update all days
          </button>
        </div>
      }
    >
      <p className="mb-3 text-[14px] leading-snug text-[#6B7280]">
        Default start and end times for each period. Every class that uses its period’s bell time updates automatically on
        every day.
      </p>

      <div className="mb-1 grid grid-cols-[56px_1fr_1fr] gap-2 px-0 text-[12px] font-medium uppercase tracking-wide text-[#9CA3AF]">
        <span />
        <span className="text-center">Start</span>
        <span className="text-center">End</span>
      </div>
      <div className="divide-y divide-[#EEF0F3]">
        {PERIODS.map((p) => (
          <div key={String(p)} className="grid grid-cols-[56px_1fr_1fr] items-center gap-2 py-2">
            <div className="flex flex-col items-center">
              <PeriodGutter period={p} />
              {p === 'homeroom' && <span className="mt-0.5 text-[10px] text-[#6B7280]">Homeroom</span>}
            </div>
            <input
              type="time"
              aria-label={`${p === 'homeroom' ? 'Homeroom' : `Period ${p}`} start`}
              className={timeInput}
              value={draft[p].start}
              onChange={(e) => update(p, 'start', e.target.value)}
            />
            <input
              type="time"
              aria-label={`${p === 'homeroom' ? 'Homeroom' : `Period ${p}`} end`}
              className={`${timeInput} ${invalid.includes(p) ? 'border-[#D9534F] text-[#D9534F]' : ''}`}
              value={draft[p].end}
              onChange={(e) => update(p, 'end', e.target.value)}
            />
          </div>
        ))}
      </div>
      {invalid.length > 0 && <p className="mt-2 text-[13px] text-[#D9534F]">End times must be after start times.</p>}

      {customTimeCount > 0 && (
        <label className="mt-4 flex items-start gap-3 rounded-xl border border-[#E1E5EB] bg-[#F8F9FB] p-3">
          <input
            type="checkbox"
            checked={resetCustom}
            onChange={(e) => setResetCustom(e.target.checked)}
            className="mt-0.5 h-5 w-5 accent-[#1870E8]"
          />
          <span className="text-[14px] text-[#374151]">
            Also reset {customTimeCount} {customTimeCount === 1 ? 'class' : 'classes'} with custom times to follow the bell
            schedule
          </span>
        </label>
      )}
    </BottomSheet>
  );
}
